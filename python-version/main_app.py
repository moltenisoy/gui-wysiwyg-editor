"""
Main Application for Python WYSIWYG Editor
Converted from App.tsx and main.tsx
"""

import tkinter as tk
from tkinter import messagebox, filedialog, Menu, ttk
import json
import os
import subprocess
import base64
from typing import List, Optional, Dict, Any
from dataclasses import asdict
from pathlib import Path

from lib.types import Project, Slide, CanvasObject, EditorState, Asset, EventMapping
from lib.editor_utils import (
    generate_id, export_to_json, generate_batch_installer,
    generate_requirements_txt
)
from components.canvas import Canvas
from components.toolbar import Toolbar
from components.properties_panel import PropertiesPanel


# Demo project data
def create_demo_project() -> Project:
    """Create a demo project with sample content"""
    demo_slide = Slide(
        id='slide_1',
        name='Slide 1',
        background='#ffffff',
        objects=[
            CanvasObject(
                id='obj_demo_1',
                type='rectangle',
                x=100,
                y=100,
                width=200,
                height=150,
                rotation=0,
                opacity=1,
                zIndex=0,
                fill='#3b82f6',
                stroke='#1e40af',
                strokeWidth=2,
                visible=True
            ),
            CanvasObject(
                id='obj_demo_2',
                type='text',
                x=120,
                y=300,
                width=300,
                height=40,
                rotation=0,
                opacity=1,
                zIndex=1,
                fill='#1e40af',
                text='Welcome to Interface Studio',
                fontSize=24,
                fontFamily='Inter',
                visible=True
            ),
        ],
        animations=[]
    )
    
    return Project(
        id=generate_id(),
        name='Demo Project',
        canvasWidth=800,
        canvasHeight=600,
        currentSlideId='slide_1',
        slides=[demo_slide],
        assets=[]
    )


class WYSIWYGEditorApp:
    """Main application class"""
    
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title('WYSIWYG Interface Editor - Python Version')
        self.root.geometry('1400x900')
        
        # Application state
        self.project = create_demo_project()
        self.editor_state = EditorState()
        self.clipboard: Optional[CanvasObject] = None
        self.background_audio = None
        
        # Theme colors
        self.themes = {
            'light': {
                'bg': '#ffffff',
                'fg': '#000000',
                'panel_bg': '#f9fafb',
                'panel_fg': '#111827',
                'button_bg': '#3b82f6',
                'button_fg': '#ffffff'
            },
            'dark': {
                'bg': '#1f2937',
                'fg': '#f9fafb',
                'panel_bg': '#111827',
                'panel_fg': '#f9fafb',
                'button_bg': '#3b82f6',
                'button_fg': '#ffffff'
            }
        }
        
        # Setup menu bar
        self._setup_menu()
        
        # Setup UI
        self._setup_ui()
        
        # Apply theme
        self._apply_theme()
        
        # Initial render
        self._update_canvas()
    
    def _setup_ui(self):
        """Setup the user interface"""
        # Toolbar
        self.toolbar = Toolbar(
            self.root,
            on_tool_change=self._on_tool_change,
            on_preview_toggle=self._on_preview_toggle,
            on_play_toggle=self._on_play_toggle,
            on_save=self._on_save,
            on_export=self._on_export
        )
        
        # Main content frame
        content_frame = tk.Frame(self.root)
        content_frame.pack(fill='both', expand=True)
        
        # Left panel (Slides & Assets)
        left_panel = tk.Frame(content_frame, bg='#f9fafb', width=250, relief='solid', borderwidth=1)
        left_panel.pack(side='left', fill='y')
        left_panel.pack_propagate(False)
        
        # Slides section
        slides_label = tk.Label(
            left_panel,
            text='Slides',
            font=('Inter', 12, 'bold'),
            bg='#f9fafb',
            fg='#111827'
        )
        slides_label.pack(pady=(10, 5), padx=10, anchor='w')
        
        # Slides list
        self.slides_listbox = tk.Listbox(left_panel, height=10)
        self.slides_listbox.pack(fill='x', padx=10, pady=5)
        self.slides_listbox.bind('<<ListboxSelect>>', self._on_slide_select)
        self._update_slides_list()
        
        # Add slide button
        add_slide_btn = tk.Button(
            left_panel,
            text='+ Add Slide',
            command=self._on_add_slide,
            width=20
        )
        add_slide_btn.pack(pady=5)
        
        # Layers section
        layers_label = tk.Label(
            left_panel,
            text='Layers',
            font=('Inter', 12, 'bold'),
            bg='#f9fafb',
            fg='#111827'
        )
        layers_label.pack(pady=(20, 5), padx=10, anchor='w')
        
        # Layers list
        self.layers_listbox = tk.Listbox(left_panel, height=15)
        self.layers_listbox.pack(fill='both', expand=True, padx=10, pady=5)
        self.layers_listbox.bind('<<ListboxSelect>>', self._on_layer_select)
        
        # Canvas (center)
        canvas_frame = tk.Frame(content_frame, bg='#e5e7eb')
        canvas_frame.pack(side='left', fill='both', expand=True)
        
        self.canvas = Canvas(
            canvas_frame,
            width=self.project.canvasWidth,
            height=self.project.canvasHeight,
            on_object_select=self._on_object_select,
            on_objects_change=self._on_objects_change,
            on_object_event=self._handle_object_event
        )
        
        # Bind right-click for context menu on canvas
        self.canvas.canvas.bind('<Button-3>', self._show_context_menu)
        
        # Properties panel (right)
        self.properties_panel = PropertiesPanel(
            content_frame,
            on_update=self._on_property_update,
            on_delete=self._on_delete_object,
            on_z_index_change=self._on_z_index_change
        )
        
        # Status bar
        self.status_bar = tk.Label(
            self.root,
            text='Ready',
            bd=1,
            relief='sunken',
            anchor='w',
            bg='#f3f4f6'
        )
        self.status_bar.pack(side='bottom', fill='x')
    
    def _setup_menu(self):
        """Setup the menu bar"""
        menubar = Menu(self.root)
        self.root.config(menu=menubar)
        
        # File menu
        file_menu = Menu(menubar, tearoff=0)
        menubar.add_cascade(label="Archivo", menu=file_menu)
        file_menu.add_command(label="Nuevo Proyecto", command=self._new_project)
        file_menu.add_command(label="Abrir Proyecto", command=self._open_project)
        file_menu.add_command(label="Guardar Proyecto", command=self._on_save)
        file_menu.add_separator()
        file_menu.add_command(label="Importar Assets", command=self._import_assets)
        file_menu.add_separator()
        file_menu.add_command(label="Exportar", command=self._on_export)
        file_menu.add_separator()
        file_menu.add_command(label="Salir", command=self.root.quit)
        
        # View menu
        view_menu = Menu(menubar, tearoff=0)
        menubar.add_cascade(label="Ver", menu=view_menu)
        view_menu.add_command(label="Modo Preview", command=self._on_preview_toggle)
        view_menu.add_separator()
        view_menu.add_command(label="Tema Oscuro", command=self._toggle_theme)
        
        # Audio menu
        audio_menu = Menu(menubar, tearoff=0)
        menubar.add_cascade(label="Audio", menu=audio_menu)
        audio_menu.add_command(label="Configurar Música de Fondo", command=self._configure_background_music)
        audio_menu.add_command(label="Reproducir Música de Fondo", command=self._play_background_music)
        audio_menu.add_command(label="Detener Música de Fondo", command=self._stop_background_music)
    
    def _apply_theme(self):
        """Apply current theme to the application"""
        theme = self.themes['dark'] if self.project.darkMode else self.themes['light']
        
        self.root.configure(bg=theme['bg'])
        
        # Update status bar
        self.status_bar.configure(bg=theme['panel_bg'], fg=theme['panel_fg'])
    
    def _toggle_theme(self):
        """Toggle between light and dark theme"""
        self.project.darkMode = not self.project.darkMode
        self._apply_theme()
        self.status_bar.config(text=f"Tema: {'Oscuro' if self.project.darkMode else 'Claro'}")
    
    def _new_project(self):
        """Create a new project"""
        if messagebox.askyesno("Nuevo Proyecto", "¿Desea crear un nuevo proyecto? Los cambios no guardados se perderán."):
            self.project = create_demo_project()
            self.editor_state = EditorState()
            self.clipboard = None
            self._update_canvas()
            self._update_slides_list()
            messagebox.showinfo("Éxito", "Nuevo proyecto creado")
    
    def _open_project(self):
        """Open an existing project"""
        file_path = filedialog.askopenfilename(
            title="Abrir Proyecto",
            filetypes=[("JSON files", "*.json"), ("All files", "*.*")]
        )
        if file_path:
            try:
                with open(file_path, 'r') as f:
                    data = json.load(f)
                # Convert dict to Project (simplified)
                messagebox.showinfo("Éxito", "Proyecto cargado (función en desarrollo)")
            except Exception as e:
                messagebox.showerror("Error", f"Error al abrir proyecto: {e}")
    
    def _import_assets(self):
        """Import assets (images, audio, video, gifs)"""
        file_paths = filedialog.askopenfilenames(
            title="Importar Assets",
            filetypes=[
                ("Todos los archivos soportados", "*.png *.jpg *.jpeg *.gif *.mp3 *.wav *.mp4 *.avi"),
                ("Imágenes", "*.png *.jpg *.jpeg"),
                ("GIFs Animados", "*.gif"),
                ("Audio", "*.mp3 *.wav"),
                ("Video", "*.mp4 *.avi"),
                ("Todos los archivos", "*.*")
            ]
        )
        
        if file_paths:
            for file_path in file_paths:
                try:
                    # Determine asset type
                    ext = Path(file_path).suffix.lower()
                    if ext in ['.png', '.jpg', '.jpeg']:
                        asset_type = 'image'
                    elif ext == '.gif':
                        asset_type = 'gif'
                    elif ext in ['.mp3', '.wav']:
                        asset_type = 'audio'
                    elif ext in ['.mp4', '.avi']:
                        asset_type = 'video'
                    else:
                        continue
                    
                    # Read file and convert to base64
                    with open(file_path, 'rb') as f:
                        file_data = f.read()
                        data_url = f"data:image/{ext[1:]};base64,{base64.b64encode(file_data).decode()}"
                    
                    # Create asset
                    new_asset = Asset(
                        id=generate_id(),
                        name=Path(file_path).name,
                        type=asset_type,
                        url=file_path,
                        dataUrl=data_url
                    )
                    
                    self.project.assets.append(new_asset)
                    
                except Exception as e:
                    messagebox.showerror("Error", f"Error al importar {file_path}: {e}")
            
            self._update_assets_list()
            messagebox.showinfo("Éxito", f"{len(file_paths)} asset(s) importado(s)")
    
    def _update_assets_list(self):
        """Update assets list (placeholder for UI component)"""
        # This would update an assets panel if implemented
        pass
    
    def _configure_background_music(self):
        """Configure background music"""
        if not self.project.assets:
            messagebox.showinfo("Info", "Importe primero assets de audio")
            return
        
        # Show dialog to select audio asset
        audio_assets = [a for a in self.project.assets if a.type == 'audio']
        if not audio_assets:
            messagebox.showinfo("Info", "No hay assets de audio disponibles")
            return
        
        dialog = tk.Toplevel(self.root)
        dialog.title("Seleccionar Música de Fondo")
        dialog.geometry("400x300")
        
        tk.Label(dialog, text="Seleccione un archivo de audio:", font=('Inter', 12)).pack(pady=10)
        
        listbox = tk.Listbox(dialog)
        listbox.pack(fill='both', expand=True, padx=20, pady=10)
        
        for asset in audio_assets:
            listbox.insert(tk.END, asset.name)
        
        def select_audio():
            selection = listbox.curselection()
            if selection:
                selected_asset = audio_assets[selection[0]]
                self.project.backgroundMusicAssetId = selected_asset.id
                self.project.backgroundMusic = selected_asset.dataUrl
                dialog.destroy()
                messagebox.showinfo("Éxito", f"Música de fondo configurada: {selected_asset.name}")
        
        tk.Button(dialog, text="Seleccionar", command=select_audio).pack(pady=10)
    
    def _play_background_music(self):
        """Play background music"""
        if not self.project.backgroundMusic:
            messagebox.showinfo("Info", "Configure primero la música de fondo")
            return
        
        try:
            # This would use pygame or another audio library
            messagebox.showinfo("Info", "Reproducción de música (requiere pygame u otra librería de audio)")
        except Exception as e:
            messagebox.showerror("Error", f"Error al reproducir música: {e}")
    
    def _stop_background_music(self):
        """Stop background music"""
        try:
            # This would stop the audio playback
            messagebox.showinfo("Info", "Música detenida")
        except Exception as e:
            messagebox.showerror("Error", f"Error al detener música: {e}")
    
    def _show_context_menu(self, event):
        """Show context menu for selected object"""
        if not self.editor_state.selectedObjectId:
            return
        
        context_menu = Menu(self.root, tearoff=0)
        context_menu.add_command(label="Copiar", command=self._copy_object)
        context_menu.add_command(label="Cortar", command=self._cut_object)
        context_menu.add_command(label="Pegar", command=self._paste_object)
        context_menu.add_separator()
        context_menu.add_command(label="Duplicar", command=self._duplicate_selected_object)
        context_menu.add_command(label="Eliminar", command=self._on_delete_object)
        context_menu.add_separator()
        context_menu.add_command(label="Traer al Frente", command=lambda: self._bring_to_front())
        context_menu.add_command(label="Enviar al Fondo", command=lambda: self._send_to_back())
        context_menu.add_command(label="Subir", command=lambda: self._on_z_index_change('up'))
        context_menu.add_command(label="Bajar", command=lambda: self._on_z_index_change('down'))
        context_menu.add_separator()
        context_menu.add_command(label="Agregar Eventos/Acciones", command=self._show_events_dialog)
        
        context_menu.post(event.x_root, event.y_root)
    
    def _copy_object(self):
        """Copy selected object to clipboard"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        if obj:
            self.clipboard = obj
            self.status_bar.config(text="Objeto copiado")
    
    def _cut_object(self):
        """Cut selected object to clipboard"""
        self._copy_object()
        self._on_delete_object()
        self.status_bar.config(text="Objeto cortado")
    
    def _paste_object(self):
        """Paste object from clipboard"""
        if not self.clipboard:
            messagebox.showinfo("Info", "No hay objeto en el portapapeles")
            return
        
        current_slide = self._get_current_slide()
        
        # Create a copy with new ID and offset position
        new_obj = CanvasObject(
            id=generate_id(),
            type=self.clipboard.type,
            x=self.clipboard.x + 20,
            y=self.clipboard.y + 20,
            width=self.clipboard.width,
            height=self.clipboard.height,
            rotation=self.clipboard.rotation,
            opacity=self.clipboard.opacity,
            zIndex=len(current_slide.objects),
            fill=self.clipboard.fill,
            stroke=self.clipboard.stroke,
            strokeWidth=self.clipboard.strokeWidth,
            text=self.clipboard.text,
            fontSize=self.clipboard.fontSize,
            fontFamily=self.clipboard.fontFamily,
            visible=self.clipboard.visible
        )
        
        current_slide.objects.append(new_obj)
        self.editor_state.selectedObjectId = new_obj.id
        self._update_canvas()
        self.status_bar.config(text="Objeto pegado")
    
    def _duplicate_selected_object(self):
        """Duplicate the currently selected object"""
        if not self.editor_state.selectedObjectId:
            return
        
        self._copy_object()
        self._paste_object()
    
    def _bring_to_front(self):
        """Bring selected object to front"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        if obj:
            max_z = max([o.zIndex for o in current_slide.objects], default=0)
            obj.zIndex = max_z + 1
            self._update_canvas()
    
    def _send_to_back(self):
        """Send selected object to back"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        if obj:
            obj.zIndex = 0
            # Increment z-index of all other objects
            for other in current_slide.objects:
                if other.id != obj.id:
                    other.zIndex += 1
            self._update_canvas()
    
    def _show_events_dialog(self):
        """Show dialog to configure events and actions for selected object"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        if not obj:
            return
        
        dialog = tk.Toplevel(self.root)
        dialog.title(f"Eventos y Acciones - {obj.type}")
        dialog.geometry("600x700")
        
        tk.Label(dialog, text="Configurar Eventos y Acciones", font=('Inter', 14, 'bold')).pack(pady=10)
        
        # Event type selection
        frame1 = tk.Frame(dialog)
        frame1.pack(fill='x', padx=20, pady=5)
        tk.Label(frame1, text="Tipo de Evento:", width=20, anchor='w').pack(side='left')
        
        event_var = tk.StringVar(value='left_click')
        event_combo = ttk.Combobox(frame1, textvariable=event_var, state='readonly')
        event_combo['values'] = [
            'left_click', 'double_left_click', 'left_hold',
            'right_click', 'double_right_click', 'right_hold',
            'middle_click', 'hover_enter', 'hover_exit',
            'mouse_wheel_up', 'mouse_wheel_down'
        ]
        event_combo.pack(side='left', fill='x', expand=True)
        
        # Action type selection
        frame2 = tk.Frame(dialog)
        frame2.pack(fill='x', padx=20, pady=5)
        tk.Label(frame2, text="Acción:", width=20, anchor='w').pack(side='left')
        
        action_var = tk.StringVar(value='show_message')
        action_combo = ttk.Combobox(frame2, textvariable=action_var, state='readonly')
        action_combo['values'] = [
            'show_message', 'toggle_visibility', 'change_color',
            'play_sound', 'stop_audio', 'execute_file', 'run_script',
            'open_program', 'volume_up', 'volume_down',
            'close_all_windows', 'minimize_all_windows',
            'goto_slide', 'play_animation', 'play_background_music',
            'stop_background_music'
        ]
        action_combo.pack(side='left', fill='x', expand=True)
        
        # Parameters frame
        params_frame = tk.LabelFrame(dialog, text="Parámetros de la Acción", padx=10, pady=10)
        params_frame.pack(fill='both', expand=True, padx=20, pady=10)
        
        tk.Label(params_frame, text="Mensaje / Parámetro 1:").pack(anchor='w')
        param1_entry = tk.Entry(params_frame)
        param1_entry.pack(fill='x', pady=5)
        
        tk.Label(params_frame, text="Archivo / Ruta / Parámetro 2:").pack(anchor='w')
        param2_entry = tk.Entry(params_frame)
        param2_entry.pack(fill='x', pady=5)
        
        def browse_file():
            file_path = filedialog.askopenfilename(title="Seleccionar archivo")
            if file_path:
                param2_entry.delete(0, tk.END)
                param2_entry.insert(0, file_path)
        
        tk.Button(params_frame, text="Examinar...", command=browse_file).pack(pady=5)
        
        # Add event button
        def add_event():
            event_type = event_var.get()
            action_type = action_var.get()
            
            params = {}
            if param1_entry.get():
                params['message'] = param1_entry.get()
                params['value'] = param1_entry.get()
            if param2_entry.get():
                params['file_path'] = param2_entry.get()
                params['script'] = param2_entry.get()
            
            new_event = EventMapping(
                id=generate_id(),
                event=event_type,
                action=action_type,
                params=params
            )
            
            obj.events.append(new_event)
            self._update_canvas()
            messagebox.showinfo("Éxito", f"Evento '{event_type}' → '{action_type}' agregado")
            dialog.destroy()
        
        tk.Button(dialog, text="Agregar Evento", command=add_event, bg='#3b82f6', fg='white').pack(pady=10)
        
        # List current events
        if obj.events:
            events_frame = tk.LabelFrame(dialog, text="Eventos Configurados", padx=10, pady=10)
            events_frame.pack(fill='both', expand=True, padx=20, pady=10)
            
            for evt in obj.events:
                tk.Label(
                    events_frame,
                    text=f"{evt.event} → {evt.action}",
                    anchor='w'
                ).pack(fill='x')
    
                    anchor='w'
                ).pack(fill='x')
    
    def _get_current_slide(self) -> Slide:
        """Get the current slide"""
        return next(
            (s for s in self.project.slides if s.id == self.project.currentSlideId),
            self.project.slides[0]
        )
    
    def _update_canvas(self):
        """Update canvas with current slide objects"""
        current_slide = self._get_current_slide()
        self.canvas.set_objects(current_slide.objects)
        self.canvas.set_selected_object_id(self.editor_state.selectedObjectId)
        self.canvas.set_preview_mode(self.editor_state.isPreviewMode)
        self._update_layers_list()
    
    def _update_slides_list(self):
        """Update the slides listbox"""
        self.slides_listbox.delete(0, tk.END)
        for i, slide in enumerate(self.project.slides):
            self.slides_listbox.insert(tk.END, f"{i+1}. {slide.name}")
            if slide.id == self.project.currentSlideId:
                self.slides_listbox.selection_set(i)
    
    def _update_layers_list(self):
        """Update the layers listbox"""
        self.layers_listbox.delete(0, tk.END)
        current_slide = self._get_current_slide()
        sorted_objects = sorted(current_slide.objects, key=lambda o: o.zIndex, reverse=True)
        for obj in sorted_objects:
            label = f"{obj.type} ({obj.id[:8]}...)"
            if obj.id == self.editor_state.selectedObjectId:
                label = f"► {label}"
            self.layers_listbox.insert(tk.END, label)
    
    def _on_tool_change(self, tool):
        """Handle tool change"""
        self.editor_state.tool = tool
        self.canvas.set_tool(tool)
        self.status_bar.config(text=f'Tool: {tool}')
    
    def _on_preview_toggle(self):
        """Handle preview mode toggle"""
        self.editor_state.isPreviewMode = not self.editor_state.isPreviewMode
        self.canvas.set_preview_mode(self.editor_state.isPreviewMode)
        mode = 'Preview' if self.editor_state.isPreviewMode else 'Edit'
        self.status_bar.config(text=f'Mode: {mode}')
    
    def _on_play_toggle(self):
        """Handle play/stop toggle"""
        self.editor_state.isPlaying = not self.editor_state.isPlaying
        # Animation playback would be implemented here
        self.status_bar.config(text=f'Playing: {self.editor_state.isPlaying}')
    
    def _on_save(self):
        """Handle save project"""
        try:
            file_path = filedialog.asksaveasfilename(
                defaultextension='.json',
                filetypes=[('JSON files', '*.json'), ('All files', '*.*')],
                initialfile=f"{self.project.name.replace(' ', '_')}.json"
            )
            if file_path:
                # Convert project to dict
                project_dict = self._project_to_dict()
                json_str = export_to_json(project_dict)
                
                with open(file_path, 'w') as f:
                    f.write(json_str)
                
                messagebox.showinfo('Success', 'Project saved successfully!')
                self.status_bar.config(text=f'Saved: {file_path}')
        except Exception as e:
            messagebox.showerror('Error', f'Failed to save project: {e}')
    
    def _on_export(self):
        """Handle export project"""
        # Simple export dialog
        export_window = tk.Toplevel(self.root)
        export_window.title('Export Project')
        export_window.geometry('400x300')
        
        tk.Label(export_window, text='Export Format:', font=('Inter', 12, 'bold')).pack(pady=10)
        
        format_var = tk.StringVar(value='python')
        
        formats = [
            ('Python (tkinter)', 'python'),
            ('JavaScript (HTML Canvas)', 'javascript'),
            ('TypeScript (HTML Canvas)', 'typescript'),
            ('HTML', 'html'),
            ('React (TSX)', 'react')
        ]
        
        for label, value in formats:
            tk.Radiobutton(
                export_window,
                text=label,
                variable=format_var,
                value=value
            ).pack(anchor='w', padx=20)
        
        def do_export():
            language = format_var.get()
            self._export_with_language(language)
            export_window.destroy()
        
        tk.Button(export_window, text='Export', command=do_export, width=20).pack(pady=20)
    
    def _export_with_language(self, language: str):
        """Export project in specified language"""
        try:
            # Get export directory
            export_dir = filedialog.askdirectory(title='Select Export Directory')
            if not export_dir:
                return
            
            project_dict = self._project_to_dict()
            
            # Generate code (simplified - would use full generator from editor_utils)
            if language == 'python':
                code = self._generate_python_export(project_dict)
                filename = 'generated_interface.py'
            else:
                code = f"# Export for {language} not fully implemented in Python version"
                filename = f'interface.{language}'
            
            # Save code file
            code_path = f"{export_dir}/{filename}"
            with open(code_path, 'w') as f:
                f.write(code)
            
            # Save manifest
            manifest_path = f"{export_dir}/interface_manifest.json"
            with open(manifest_path, 'w') as f:
                f.write(export_to_json(project_dict))
            
            # For Python, also save installer and requirements
            if language == 'python':
                installer_path = f"{export_dir}/install_dependencies.bat"
                with open(installer_path, 'w') as f:
                    f.write(generate_batch_installer())
                
                requirements_path = f"{export_dir}/requirements.txt"
                with open(requirements_path, 'w') as f:
                    f.write(generate_requirements_txt())
            
            messagebox.showinfo('Success', f'Exported to {export_dir}')
            self.status_bar.config(text=f'Exported as {language}')
        except Exception as e:
            messagebox.showerror('Error', f'Failed to export: {e}')
    
    def _generate_python_export(self, project_dict: Dict) -> str:
        """Generate Python code for export"""
        slide = project_dict['slides'][0] if project_dict['slides'] else {}
        objects = slide.get('objects', [])
        
        # Generate object creation code
        objects_code = ""
        event_handlers_code = ""
        
        for obj in objects:
            obj_id = obj['id']
            obj_type = obj['type']
            
            if obj_type == 'rectangle':
                objects_code += f"""
        self.canvas.create_rectangle(
            {obj['x']}, {obj['y']},
            {obj['x'] + obj['width']}, {obj['y'] + obj['height']},
            fill='{obj.get('fill', '#000000')}',
            outline='{obj.get('stroke', '')}',
            width={obj.get('strokeWidth', 0)},
            tags=('{obj_id}',)
        )
"""
            elif obj_type == 'circle':
                objects_code += f"""
        self.canvas.create_oval(
            {obj['x']}, {obj['y']},
            {obj['x'] + obj['width']}, {obj['y'] + obj['height']},
            fill='{obj.get('fill', '#000000')}',
            outline='{obj.get('stroke', '')}',
            width={obj.get('strokeWidth', 0)},
            tags=('{obj_id}',)
        )
"""
            elif obj_type == 'text':
                objects_code += f"""
        self.canvas.create_text(
            {obj['x']}, {obj['y']},
            text='{obj.get('text', '')}',
            fill='{obj.get('fill', '#000000')}',
            font=('{obj.get('fontFamily', 'Arial')}', {obj.get('fontSize', 16)}),
            anchor='nw',
            tags=('{obj_id}',)
        )
"""
            
            # Generate event bindings
            events = obj.get('events', [])
            for evt in events:
                event_type = evt['event']
                action = evt['action']
                params = evt.get('params', {})
                
                # Map event types to Tkinter events
                tk_event = {
                    'left_click': '<Button-1>',
                    'right_click': '<Button-3>',
                    'double_left_click': '<Double-Button-1>',
                    'middle_click': '<Button-2>',
                    'hover_enter': '<Enter>',
                    'hover_exit': '<Leave>'
                }.get(event_type, '<Button-1>')
                
                handler_name = f"on_{obj_id}_{event_type}"
                
                # Generate handler code based on action
                handler_body = ""
                if action == 'show_message':
                    handler_body = f"        messagebox.showinfo('Mensaje', '{params.get('message', '')}')"
                elif action == 'execute_file':
                    handler_body = f"        subprocess.Popen(['{params.get('file_path', '')}'], shell=True)"
                elif action == 'run_script':
                    handler_body = f"        subprocess.run('{params.get('script', '')}', shell=True)"
                elif action == 'open_program':
                    handler_body = f"        os.startfile('{params.get('file_path', '')}')"
                elif action == 'volume_up':
                    handler_body = "        # Requires nircmd: subprocess.run(['nircmd.exe', 'changesysvolume', '2000'], shell=True)"
                elif action == 'volume_down':
                    handler_body = "        # Requires nircmd: subprocess.run(['nircmd.exe', 'changesysvolume', '-2000'], shell=True)"
                else:
                    handler_body = f"        # Action: {action}"
                
                event_handlers_code += f"""
    def {handler_name}(self, event):
        \"\"\"Handler for {event_type} on {obj_id}\"\"\"
{handler_body}
"""
                
                objects_code += f"""
        self.canvas.tag_bind('{obj_id}', '{tk_event}', self.{handler_name})
"""
        
        return f"""# Generated Interface - Auto-generated from WYSIWYG Editor
# Project: {project_dict.get('name', 'Untitled')}

import tkinter as tk
from tkinter import messagebox
from PIL import Image, ImageTk
import subprocess
import os

class GeneratedInterface:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title('{project_dict.get('name', 'Generated Interface')}')
        
        # Create canvas
        self.canvas = tk.Canvas(
            root,
            width={project_dict.get('canvasWidth', 800)},
            height={project_dict.get('canvasHeight', 600)},
            bg='{slide.get('background', '#ffffff')}'
        )
        self.canvas.pack()
        
        # Create objects
        self._create_objects()
    
    def _create_objects(self):
        \"\"\"Create all canvas objects\"\"\"
{objects_code}
{event_handlers_code}

if __name__ == '__main__':
    root = tk.Tk()
    app = GeneratedInterface(root)
    root.mainloop()
"""
    
    def _on_object_select(self, obj_id: Optional[str]):
        """Handle object selection"""
        self.editor_state.selectedObjectId = obj_id
        
        if obj_id:
            current_slide = self._get_current_slide()
            obj = next((o for o in current_slide.objects if o.id == obj_id), None)
            self.properties_panel.set_object(obj)
            self.status_bar.config(text=f'Selected: {obj.type if obj else "None"}')
        else:
            self.properties_panel.set_object(None)
            self.status_bar.config(text='No selection')
        
        self._update_layers_list()
    
    def _on_objects_change(self, objects: List[CanvasObject]):
        """Handle objects change"""
        current_slide = self._get_current_slide()
        current_slide.objects = objects
        self._update_layers_list()
    
    def _on_property_update(self, updates: Dict[str, Any]):
        """Handle property update"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        
        if obj:
            for key, value in updates.items():
                setattr(obj, key, value)
            self._update_canvas()
            # Re-set object to update properties panel
            self.properties_panel.set_object(obj)
    
    def _on_delete_object(self):
        """Handle object deletion"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        current_slide.objects = [
            o for o in current_slide.objects
            if o.id != self.editor_state.selectedObjectId
        ]
        
        self.editor_state.selectedObjectId = None
        self._update_canvas()
        self.properties_panel.set_object(None)
        messagebox.showinfo('Success', 'Object deleted')
    
    def _on_z_index_change(self, direction: str):
        """Handle z-index change"""
        if not self.editor_state.selectedObjectId:
            return
        
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == self.editor_state.selectedObjectId), None)
        
        if obj:
            if direction == 'up':
                obj.zIndex += 1
            else:
                obj.zIndex = max(0, obj.zIndex - 1)
            
            self._update_canvas()
    
    def _on_slide_select(self, event):
        """Handle slide selection"""
        selection = self.slides_listbox.curselection()
        if selection:
            index = selection[0]
            self.project.currentSlideId = self.project.slides[index].id
            self.editor_state.selectedObjectId = None
            self._update_canvas()
            self.properties_panel.set_object(None)
    
    def _on_layer_select(self, event):
        """Handle layer selection"""
        selection = self.layers_listbox.curselection()
        if selection:
            index = selection[0]
            current_slide = self._get_current_slide()
            sorted_objects = sorted(current_slide.objects, key=lambda o: o.zIndex, reverse=True)
            if index < len(sorted_objects):
                obj = sorted_objects[index]
                self._on_object_select(obj.id)
                self.canvas.set_selected_object_id(obj.id)
                self.canvas.render()
    
    def _on_add_slide(self):
        """Handle add slide"""
        new_slide = Slide(
            id=generate_id(),
            name=f'Slide {len(self.project.slides) + 1}',
            background='#ffffff',
            objects=[],
            animations=[]
        )
        self.project.slides.append(new_slide)
        self.project.currentSlideId = new_slide.id
        self._update_slides_list()
        self._update_canvas()
        messagebox.showinfo('Success', 'Slide created')
    
    def _handle_object_event(self, obj_id: str, event_type: str):
        """Handle object event in preview mode"""
        current_slide = self._get_current_slide()
        obj = next((o for o in current_slide.objects if o.id == obj_id), None)
        
        if not obj:
            return
        
        # Find event mapping
        event_mapping = next((e for e in obj.events if e.event == event_type), None)
        if not event_mapping:
            return
        
        # Execute action
        action = event_mapping.action
        params = event_mapping.params or {}
        
        if action == 'toggle_visibility':
            obj.visible = not obj.visible
            self._update_canvas()
        elif action == 'change_color' and 'color' in params:
            obj.fill = params['color']
            self._update_canvas()
        elif action == 'show_message' and 'message' in params:
            messagebox.showinfo('Mensaje', params['message'])
        elif action == 'goto_slide' and 'slide_id' in params:
            self.project.currentSlideId = params['slide_id']
            self._update_canvas()
        elif action == 'play_sound':
            try:
                # Simplified - would need pygame or similar
                messagebox.showinfo('Audio', 'Reproducir sonido (requiere pygame)')
            except Exception as e:
                messagebox.showerror('Error', f'Error al reproducir sonido: {e}')
        elif action == 'stop_audio':
            try:
                messagebox.showinfo('Audio', 'Detener audio (requiere pygame)')
            except Exception as e:
                messagebox.showerror('Error', f'Error al detener audio: {e}')
        elif action == 'execute_file' and 'file_path' in params:
            try:
                subprocess.Popen([params['file_path']], shell=True)
            except Exception as e:
                messagebox.showerror('Error', f'Error al ejecutar archivo: {e}')
        elif action == 'run_script' and 'script' in params:
            try:
                subprocess.run(params['script'], shell=True)
            except Exception as e:
                messagebox.showerror('Error', f'Error al ejecutar script: {e}')
        elif action == 'open_program' and 'file_path' in params:
            try:
                os.startfile(params['file_path'])
            except Exception as e:
                messagebox.showerror('Error', f'Error al abrir programa: {e}')
        elif action == 'volume_up':
            try:
                # Windows specific - would need platform-specific implementation
                subprocess.run(['nircmd.exe', 'changesysvolume', '2000'], shell=True)
            except Exception as e:
                messagebox.showinfo('Info', 'Subir volumen (requiere nircmd)')
        elif action == 'volume_down':
            try:
                subprocess.run(['nircmd.exe', 'changesysvolume', '-2000'], shell=True)
            except Exception as e:
                messagebox.showinfo('Info', 'Bajar volumen (requiere nircmd)')
        elif action == 'close_all_windows':
            try:
                subprocess.run(['taskkill', '/F', '/FI', 'STATUS eq RUNNING'], shell=True)
            except Exception as e:
                messagebox.showerror('Error', f'Error al cerrar ventanas: {e}')
        elif action == 'minimize_all_windows':
            try:
                self.root.iconify()
            except Exception as e:
                messagebox.showerror('Error', f'Error al minimizar: {e}')
        elif action == 'play_background_music':
            self._play_background_music()
        elif action == 'stop_background_music':
            self._stop_background_music()
        elif action == 'play_animation':
            self.editor_state.isPlaying = True
            self.status_bar.config(text='Reproduciendo animación')
        elif action == 'call_callback':
            messagebox.showinfo('Callback', f'Callback: {obj_id}_{event_type}')
    
    def _project_to_dict(self) -> Dict[str, Any]:
        """Convert project to dictionary"""
        return {
            'id': self.project.id,
            'name': self.project.name,
            'canvasWidth': self.project.canvasWidth,
            'canvasHeight': self.project.canvasHeight,
            'currentSlideId': self.project.currentSlideId,
            'slides': [
                {
                    'id': slide.id,
                    'name': slide.name,
                    'background': slide.background,
                    'objects': [
                        {
                            'id': obj.id,
                            'type': obj.type,
                            'x': obj.x,
                            'y': obj.y,
                            'width': obj.width,
                            'height': obj.height,
                            'rotation': obj.rotation,
                            'opacity': obj.opacity,
                            'zIndex': obj.zIndex,
                            'fill': obj.fill,
                            'stroke': obj.stroke,
                            'strokeWidth': obj.strokeWidth,
                            'text': obj.text,
                            'fontSize': obj.fontSize,
                            'fontFamily': obj.fontFamily,
                            'visible': obj.visible,
                            'events': [
                                {
                                    'id': evt.id,
                                    'event': evt.event,
                                    'action': evt.action,
                                    'params': evt.params
                                }
                                for evt in obj.events
                            ]
                        }
                        for obj in slide.objects
                    ],
                    'animations': []
                }
                for slide in self.project.slides
            ],
            'assets': [
                {
                    'id': asset.id,
                    'name': asset.name,
                    'type': asset.type,
                    'url': asset.url,
                    'dataUrl': asset.dataUrl
                }
                for asset in self.project.assets
            ]
        }


def main():
    """Main entry point"""
    root = tk.Tk()
    app = WYSIWYGEditorApp(root)
    root.mainloop()


if __name__ == '__main__':
    main()
