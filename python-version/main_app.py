"""
Main Application for Python WYSIWYG Editor
Converted from App.tsx and main.tsx
"""

import tkinter as tk
from tkinter import messagebox, filedialog
import json
from typing import List, Optional, Dict, Any
from dataclasses import asdict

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
        
        # Setup UI
        self._setup_ui()
        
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
        
        return f"""# Generated Interface - Auto-generated from WYSIWYG Editor
# Project: {project_dict.get('name', 'Untitled')}

import tkinter as tk
from PIL import Image, ImageTk

class GeneratedInterface:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title('{project_dict.get('name', 'Generated Interface')}')
        self.canvas = tk.Canvas(
            root,
            width={project_dict.get('canvasWidth', 800)},
            height={project_dict.get('canvasHeight', 600)},
            bg='{slide.get('background', '#ffffff')}'
        )
        self.canvas.pack()
        self._create_objects()
    
    def _create_objects(self):
        # Objects would be generated here
        pass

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
            messagebox.showinfo('Message', params['message'])
        elif action == 'goto_slide' and 'slide_id' in params:
            self.project.currentSlideId = params['slide_id']
            self._update_canvas()
        # Add more action handlers as needed
    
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
