"""
Properties Panel component for the WYSIWYG Editor
Converted from PropertiesPanel.tsx
"""

import tkinter as tk
from tkinter import ttk, colorchooser
from typing import Optional, Callable, Dict, Any
from lib.types import CanvasObject


class PropertiesPanel:
    """Panel for editing object properties"""
    
    def __init__(
        self,
        parent: tk.Widget,
        on_update: Optional[Callable[[Dict[str, Any]], None]] = None,
        on_delete: Optional[Callable[[], None]] = None,
        on_z_index_change: Optional[Callable[[str], None]] = None
    ):
        self.parent = parent
        self.on_update = on_update
        self.on_delete = on_delete
        self.on_z_index_change = on_z_index_change
        
        self.current_object: Optional[CanvasObject] = None
        
        # Create panel frame
        self.frame = tk.Frame(parent, bg='#f9fafb', width=300, relief='solid', borderwidth=1)
        self.frame.pack(side='right', fill='y')
        self.frame.pack_propagate(False)
        
        # Title
        title = tk.Label(
            self.frame,
            text='Properties',
            font=('Inter', 14, 'bold'),
            bg='#f9fafb',
            fg='#111827'
        )
        title.pack(pady=(10, 5), padx=10, anchor='w')
        
        # Scrollable content
        self.canvas = tk.Canvas(self.frame, bg='#f9fafb', highlightthickness=0)
        scrollbar = ttk.Scrollbar(self.frame, orient='vertical', command=self.canvas.yview)
        self.content_frame = tk.Frame(self.canvas, bg='#f9fafb')
        
        self.content_frame.bind(
            '<Configure>',
            lambda e: self.canvas.configure(scrollregion=self.canvas.bbox('all'))
        )
        
        self.canvas.create_window((0, 0), window=self.content_frame, anchor='nw')
        self.canvas.configure(yscrollcommand=scrollbar.set)
        
        self.canvas.pack(side='left', fill='both', expand=True, padx=10, pady=10)
        scrollbar.pack(side='right', fill='y')
        
        # Initialize with no selection message
        self._show_no_selection()
    
    def set_object(self, obj: Optional[CanvasObject]):
        """Set the current object to display properties for"""
        self.current_object = obj
        self._render_properties()
    
    def _show_no_selection(self):
        """Show message when no object is selected"""
        # Clear content
        for widget in self.content_frame.winfo_children():
            widget.destroy()
        
        label = tk.Label(
            self.content_frame,
            text='Select an object\nto edit properties',
            font=('Inter', 12),
            bg='#f9fafb',
            fg='#6b7280',
            justify='center'
        )
        label.pack(pady=50)
    
    def _render_properties(self):
        """Render property editors for the current object"""
        # Clear content
        for widget in self.content_frame.winfo_children():
            widget.destroy()
        
        if not self.current_object:
            self._show_no_selection()
            return
        
        obj = self.current_object
        
        # Position section
        self._add_section_title('Position & Size')
        self._add_number_field('X', obj.x, 'x')
        self._add_number_field('Y', obj.y, 'y')
        self._add_number_field('Width', obj.width, 'width')
        self._add_number_field('Height', obj.height, 'height')
        
        # Transform section
        self._add_section_title('Transform')
        self._add_number_field('Rotation', obj.rotation, 'rotation', min_val=-360, max_val=360)
        self._add_number_field('Opacity', obj.opacity, 'opacity', min_val=0, max_val=1, step=0.1)
        
        # Appearance section
        self._add_section_title('Appearance')
        if obj.type in ['rectangle', 'circle', 'text']:
            self._add_color_field('Fill Color', obj.fill or '#000000', 'fill')
        
        if obj.type in ['rectangle', 'circle']:
            self._add_color_field('Stroke Color', obj.stroke or '#000000', 'stroke')
            self._add_number_field('Stroke Width', obj.strokeWidth or 0, 'strokeWidth', min_val=0, max_val=20)
        
        # Text properties
        if obj.type == 'text':
            self._add_text_field('Text', obj.text or '', 'text')
            self._add_number_field('Font Size', obj.fontSize or 16, 'fontSize', min_val=8, max_val=72)
            self._add_dropdown_field('Font Family', obj.fontFamily or 'Inter', 'fontFamily',
                                    ['Inter', 'Arial', 'Helvetica', 'Times New Roman', 'Courier'])
            self._add_dropdown_field('Font Weight', obj.fontWeight or 'normal', 'fontWeight',
                                    ['normal', 'bold'])
        
        # Layer control section
        self._add_section_title('Layer')
        layer_frame = tk.Frame(self.content_frame, bg='#f9fafb')
        layer_frame.pack(fill='x', pady=5)
        
        tk.Button(
            layer_frame,
            text='↑ Up',
            command=lambda: self._on_z_index_click('up'),
            width=10
        ).pack(side='left', padx=2)
        
        tk.Button(
            layer_frame,
            text='↓ Down',
            command=lambda: self._on_z_index_click('down'),
            width=10
        ).pack(side='left', padx=2)
        
        # Delete button
        self._add_section_title('Actions')
        delete_btn = tk.Button(
            self.content_frame,
            text='Delete Object',
            bg='#ef4444',
            fg='white',
            command=self._on_delete_click,
            width=20
        )
        delete_btn.pack(pady=5)
    
    def _add_section_title(self, title: str):
        """Add a section title"""
        label = tk.Label(
            self.content_frame,
            text=title,
            font=('Inter', 11, 'bold'),
            bg='#f9fafb',
            fg='#374151'
        )
        label.pack(pady=(15, 5), anchor='w')
        
        # Separator
        separator = tk.Frame(self.content_frame, height=1, bg='#e5e7eb')
        separator.pack(fill='x', pady=5)
    
    def _add_number_field(self, label: str, value: float, field: str, 
                         min_val: float = -10000, max_val: float = 10000, step: float = 1):
        """Add a number input field"""
        frame = tk.Frame(self.content_frame, bg='#f9fafb')
        frame.pack(fill='x', pady=2)
        
        tk.Label(
            frame,
            text=label,
            bg='#f9fafb',
            fg='#374151',
            width=12,
            anchor='w'
        ).pack(side='left')
        
        var = tk.DoubleVar(value=value)
        spinbox = tk.Spinbox(
            frame,
            from_=min_val,
            to=max_val,
            increment=step,
            textvariable=var,
            width=15,
            command=lambda: self._on_value_change(field, var.get())
        )
        spinbox.pack(side='left', padx=5)
        spinbox.bind('<Return>', lambda e: self._on_value_change(field, var.get()))
        spinbox.bind('<FocusOut>', lambda e: self._on_value_change(field, var.get()))
    
    def _add_color_field(self, label: str, value: str, field: str):
        """Add a color picker field"""
        frame = tk.Frame(self.content_frame, bg='#f9fafb')
        frame.pack(fill='x', pady=2)
        
        tk.Label(
            frame,
            text=label,
            bg='#f9fafb',
            fg='#374151',
            width=12,
            anchor='w'
        ).pack(side='left')
        
        color_btn = tk.Button(
            frame,
            text='Pick Color',
            bg=value,
            width=15,
            command=lambda: self._on_color_pick(field, value)
        )
        color_btn.pack(side='left', padx=5)
    
    def _add_text_field(self, label: str, value: str, field: str):
        """Add a text input field"""
        frame = tk.Frame(self.content_frame, bg='#f9fafb')
        frame.pack(fill='x', pady=2)
        
        tk.Label(
            frame,
            text=label,
            bg='#f9fafb',
            fg='#374151',
            width=12,
            anchor='w'
        ).pack(side='left')
        
        var = tk.StringVar(value=value)
        entry = tk.Entry(
            frame,
            textvariable=var,
            width=20
        )
        entry.pack(side='left', padx=5)
        entry.bind('<Return>', lambda e: self._on_value_change(field, var.get()))
        entry.bind('<FocusOut>', lambda e: self._on_value_change(field, var.get()))
    
    def _add_dropdown_field(self, label: str, value: str, field: str, options: list):
        """Add a dropdown field"""
        frame = tk.Frame(self.content_frame, bg='#f9fafb')
        frame.pack(fill='x', pady=2)
        
        tk.Label(
            frame,
            text=label,
            bg='#f9fafb',
            fg='#374151',
            width=12,
            anchor='w'
        ).pack(side='left')
        
        var = tk.StringVar(value=value)
        dropdown = ttk.Combobox(
            frame,
            textvariable=var,
            values=options,
            state='readonly',
            width=17
        )
        dropdown.pack(side='left', padx=5)
        dropdown.bind('<<ComboboxSelected>>', lambda e: self._on_value_change(field, var.get()))
    
    def _on_value_change(self, field: str, value: Any):
        """Handle value change"""
        if self.on_update:
            self.on_update({field: value})
    
    def _on_color_pick(self, field: str, current_color: str):
        """Handle color picker"""
        color = colorchooser.askcolor(title='Choose Color', initialcolor=current_color)
        if color[1]:  # color[1] is the hex value
            if self.on_update:
                self.on_update({field: color[1]})
            # Re-render to update button color
            self._render_properties()
    
    def _on_z_index_click(self, direction: str):
        """Handle z-index change"""
        if self.on_z_index_change:
            self.on_z_index_change(direction)
    
    def _on_delete_click(self):
        """Handle delete button"""
        if self.on_delete:
            self.on_delete()
