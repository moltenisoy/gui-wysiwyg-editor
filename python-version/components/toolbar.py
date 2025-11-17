"""
Toolbar component for the WYSIWYG Editor
Converted from Toolbar.tsx
"""

import tkinter as tk
from tkinter import ttk
from typing import Optional, Callable
from lib.types import ToolType


class Toolbar:
    """Toolbar with tools and actions"""
    
    def __init__(
        self,
        parent: tk.Widget,
        on_tool_change: Optional[Callable[[ToolType], None]] = None,
        on_preview_toggle: Optional[Callable[[], None]] = None,
        on_play_toggle: Optional[Callable[[], None]] = None,
        on_save: Optional[Callable[[], None]] = None,
        on_export: Optional[Callable[[], None]] = None
    ):
        self.parent = parent
        self.on_tool_change = on_tool_change
        self.on_preview_toggle = on_preview_toggle
        self.on_play_toggle = on_play_toggle
        self.on_save = on_save
        self.on_export = on_export
        
        self.current_tool: ToolType = 'select'
        self.is_preview_mode = False
        self.is_playing = False
        
        # Create toolbar frame
        self.frame = tk.Frame(parent, bg='#f3f4f6', height=50)
        self.frame.pack(side='top', fill='x')
        self.frame.pack_propagate(False)
        
        # Tool buttons frame
        tools_frame = tk.Frame(self.frame, bg='#f3f4f6')
        tools_frame.pack(side='left', padx=10, pady=5)
        
        # Create tool buttons
        self.tool_buttons = {}
        tools = [
            ('select', 'Select'),
            ('rectangle', 'Rectangle'),
            ('circle', 'Circle'),
            ('text', 'Text'),
            ('image', 'Image'),
            ('pencil', 'Pencil')
        ]
        
        for tool, label in tools:
            btn = tk.Button(
                tools_frame,
                text=label,
                width=10,
                command=lambda t=tool: self._on_tool_click(t)
            )
            btn.pack(side='left', padx=2)
            self.tool_buttons[tool] = btn
        
        # Update button states
        self._update_tool_buttons()
        
        # Action buttons frame
        actions_frame = tk.Frame(self.frame, bg='#f3f4f6')
        actions_frame.pack(side='right', padx=10, pady=5)
        
        # Create action buttons
        self.preview_btn = tk.Button(
            actions_frame,
            text='Preview',
            width=10,
            command=self._on_preview_click
        )
        self.preview_btn.pack(side='left', padx=2)
        
        self.play_btn = tk.Button(
            actions_frame,
            text='Play',
            width=10,
            command=self._on_play_click
        )
        self.play_btn.pack(side='left', padx=2)
        
        self.save_btn = tk.Button(
            actions_frame,
            text='Save',
            width=10,
            command=self._on_save_click
        )
        self.save_btn.pack(side='left', padx=2)
        
        self.export_btn = tk.Button(
            actions_frame,
            text='Export',
            width=10,
            command=self._on_export_click
        )
        self.export_btn.pack(side='left', padx=2)
    
    def _on_tool_click(self, tool: ToolType):
        """Handle tool button click"""
        self.current_tool = tool
        self._update_tool_buttons()
        if self.on_tool_change:
            self.on_tool_change(tool)
    
    def _update_tool_buttons(self):
        """Update tool button states"""
        for tool, btn in self.tool_buttons.items():
            if tool == self.current_tool:
                btn.config(relief='sunken', bg='#3b82f6', fg='white')
            else:
                btn.config(relief='raised', bg='#e5e7eb', fg='black')
    
    def _on_preview_click(self):
        """Handle preview button click"""
        self.is_preview_mode = not self.is_preview_mode
        if self.is_preview_mode:
            self.preview_btn.config(relief='sunken', bg='#3b82f6', fg='white')
        else:
            self.preview_btn.config(relief='raised', bg='#e5e7eb', fg='black')
        if self.on_preview_toggle:
            self.on_preview_toggle()
    
    def _on_play_click(self):
        """Handle play button click"""
        self.is_playing = not self.is_playing
        self.play_btn.config(text='Stop' if self.is_playing else 'Play')
        if self.on_play_toggle:
            self.on_play_toggle()
    
    def _on_save_click(self):
        """Handle save button click"""
        if self.on_save:
            self.on_save()
    
    def _on_export_click(self):
        """Handle export button click"""
        if self.on_export:
            self.on_export()
    
    def set_tool(self, tool: ToolType):
        """Set the current tool"""
        self.current_tool = tool
        self._update_tool_buttons()
    
    def set_preview_mode(self, preview: bool):
        """Set preview mode"""
        self.is_preview_mode = preview
        if self.is_preview_mode:
            self.preview_btn.config(relief='sunken', bg='#3b82f6', fg='white')
        else:
            self.preview_btn.config(relief='raised', bg='#e5e7eb', fg='black')
    
    def set_playing(self, playing: bool):
        """Set playing state"""
        self.is_playing = playing
        self.play_btn.config(text='Stop' if self.is_playing else 'Play')
