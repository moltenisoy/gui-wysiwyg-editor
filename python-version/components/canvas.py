"""
Canvas component for the WYSIWYG Editor
Converted from Canvas.tsx
"""

import tkinter as tk
from typing import List, Optional, Callable, Tuple
from lib.types import CanvasObject, Point, ToolType
from lib.editor_utils import is_point_in_object, snap_to_grid
from PIL import Image, ImageTk


class Canvas:
    """Main canvas component for drawing and manipulating objects"""
    
    def __init__(
        self,
        parent: tk.Widget,
        width: int = 800,
        height: int = 600,
        on_object_select: Optional[Callable[[Optional[str]], None]] = None,
        on_objects_change: Optional[Callable[[List[CanvasObject]], None]] = None,
        on_object_event: Optional[Callable[[str, str], None]] = None
    ):
        self.parent = parent
        self.canvas_width = width
        self.canvas_height = height
        self.on_object_select = on_object_select
        self.on_objects_change = on_objects_change
        self.on_object_event = on_object_event
        
        # Canvas state
        self.objects: List[CanvasObject] = []
        self.selected_object_id: Optional[str] = None
        self.tool: ToolType = 'select'
        self.is_preview_mode: bool = False
        
        # Interaction state
        self.is_dragging = False
        self.is_resizing = False
        self.drag_start: Optional[Point] = None
        self.resize_handle: Optional[str] = None
        self.images: dict = {}  # Store PhotoImage objects to prevent garbage collection
        
        # Create canvas widget
        self.canvas = tk.Canvas(
            parent,
            width=width,
            height=height,
            bg='white',
            highlightthickness=1,
            highlightbackground='#e5e7eb'
        )
        self.canvas.pack(fill='both', expand=True)
        
        # Bind events
        self.canvas.bind('<Button-1>', self._on_mouse_down)
        self.canvas.bind('<B1-Motion>', self._on_mouse_move)
        self.canvas.bind('<ButtonRelease-1>', self._on_mouse_up)
        self.canvas.bind('<Button-3>', self._on_right_click)
        self.canvas.bind('<Double-Button-1>', self._on_double_click)
        self.canvas.bind('<Enter>', self._on_mouse_enter)
        self.canvas.bind('<Leave>', self._on_mouse_leave)
        self.canvas.bind('<Button-2>', self._on_middle_click)
        self.canvas.bind('<MouseWheel>', self._on_mouse_wheel)
    
    def set_objects(self, objects: List[CanvasObject]):
        """Update the objects on the canvas"""
        self.objects = objects
        self.render()
    
    def set_selected_object_id(self, obj_id: Optional[str]):
        """Set the selected object ID"""
        self.selected_object_id = obj_id
        self.render()
    
    def set_tool(self, tool: ToolType):
        """Set the current tool"""
        self.tool = tool
    
    def set_preview_mode(self, preview: bool):
        """Set preview mode"""
        self.is_preview_mode = preview
        self.render()
    
    def render(self):
        """Render all objects on the canvas"""
        self.canvas.delete('all')
        
        # Sort objects by zIndex
        sorted_objects = sorted(self.objects, key=lambda o: o.zIndex)
        
        for obj in sorted_objects:
            if not obj.visible:
                continue
            
            self._render_object(obj)
        
        # Render selection handles if not in preview mode
        if not self.is_preview_mode and self.selected_object_id:
            selected_obj = next((o for o in self.objects if o.id == self.selected_object_id), None)
            if selected_obj:
                self._render_selection_handles(selected_obj)
    
    def _render_object(self, obj: CanvasObject):
        """Render a single object"""
        tags = (obj.id,)
        
        if obj.type == 'rectangle':
            self.canvas.create_rectangle(
                obj.x, obj.y,
                obj.x + obj.width, obj.y + obj.height,
                fill=obj.fill or '#000000',
                outline=obj.stroke or '',
                width=obj.strokeWidth or 0,
                tags=tags
            )
        
        elif obj.type == 'circle':
            self.canvas.create_oval(
                obj.x, obj.y,
                obj.x + obj.width, obj.y + obj.height,
                fill=obj.fill or '#000000',
                outline=obj.stroke or '',
                width=obj.strokeWidth or 0,
                tags=tags
            )
        
        elif obj.type == 'text':
            font = (obj.fontFamily, obj.fontSize, obj.fontWeight)
            self.canvas.create_text(
                obj.x, obj.y,
                text=obj.text or '',
                fill=obj.fill or '#000000',
                font=font,
                anchor='nw',
                width=obj.width,
                tags=tags
            )
        
        elif obj.type == 'image' and obj.imageUrl:
            try:
                # Load and cache image
                if obj.id not in self.images:
                    if obj.imageUrl.startswith('data:'):
                        # Handle data URL
                        import base64
                        import io
                        header, data = obj.imageUrl.split(',', 1)
                        image_data = base64.b64decode(data)
                        image = Image.open(io.BytesIO(image_data))
                        image = image.resize((int(obj.width), int(obj.height)), Image.Resampling.LANCZOS)
                        self.images[obj.id] = ImageTk.PhotoImage(image)
                    else:
                        # Handle file path
                        image = Image.open(obj.imageUrl)
                        image = image.resize((int(obj.width), int(obj.height)), Image.Resampling.LANCZOS)
                        self.images[obj.id] = ImageTk.PhotoImage(image)
                
                self.canvas.create_image(
                    obj.x, obj.y,
                    image=self.images[obj.id],
                    anchor='nw',
                    tags=tags
                )
            except Exception as e:
                print(f"Error loading image for {obj.id}: {e}")
                # Draw placeholder rectangle
                self.canvas.create_rectangle(
                    obj.x, obj.y,
                    obj.x + obj.width, obj.y + obj.height,
                    fill='#f0f0f0',
                    outline='#cccccc',
                    width=2,
                    tags=tags
                )
    
    def _render_selection_handles(self, obj: CanvasObject):
        """Render selection handles for the selected object"""
        # Draw selection box
        self.canvas.create_rectangle(
            obj.x - 2, obj.y - 2,
            obj.x + obj.width + 2, obj.y + obj.height + 2,
            outline='#3b82f6',
            width=2,
            tags='selection'
        )
        
        # Draw resize handles
        handle_size = 8
        handles = [
            ('nw', obj.x, obj.y),
            ('n', obj.x + obj.width / 2, obj.y),
            ('ne', obj.x + obj.width, obj.y),
            ('e', obj.x + obj.width, obj.y + obj.height / 2),
            ('se', obj.x + obj.width, obj.y + obj.height),
            ('s', obj.x + obj.width / 2, obj.y + obj.height),
            ('sw', obj.x, obj.y + obj.height),
            ('w', obj.x, obj.y + obj.height / 2),
        ]
        
        for handle_name, x, y in handles:
            self.canvas.create_rectangle(
                x - handle_size / 2, y - handle_size / 2,
                x + handle_size / 2, y + handle_size / 2,
                fill='white',
                outline='#3b82f6',
                width=2,
                tags=('selection', f'handle_{handle_name}')
            )
    
    def _get_object_at_point(self, x: float, y: float) -> Optional[CanvasObject]:
        """Get the topmost object at a point"""
        point = Point(x, y)
        # Check objects in reverse zIndex order (topmost first)
        sorted_objects = sorted(self.objects, key=lambda o: o.zIndex, reverse=True)
        for obj in sorted_objects:
            if obj.visible and is_point_in_object(point, obj):
                return obj
        return None
    
    def _get_resize_handle_at_point(self, x: float, y: float, obj: CanvasObject) -> Optional[str]:
        """Check if a point is on a resize handle"""
        handle_size = 8
        handles = [
            ('nw', obj.x, obj.y),
            ('n', obj.x + obj.width / 2, obj.y),
            ('ne', obj.x + obj.width, obj.y),
            ('e', obj.x + obj.width, obj.y + obj.height / 2),
            ('se', obj.x + obj.width, obj.y + obj.height),
            ('s', obj.x + obj.width / 2, obj.y + obj.height),
            ('sw', obj.x, obj.y + obj.height),
            ('w', obj.x, obj.y + obj.height / 2),
        ]
        
        for handle_name, hx, hy in handles:
            if abs(x - hx) <= handle_size and abs(y - hy) <= handle_size:
                return handle_name
        return None
    
    def _on_mouse_down(self, event):
        """Handle mouse button press"""
        if self.is_preview_mode:
            # In preview mode, trigger events
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                self.on_object_event(obj.id, 'left_click')
            return
        
        if self.tool == 'select':
            selected_obj = next((o for o in self.objects if o.id == self.selected_object_id), None)
            if selected_obj:
                # Check if clicking on resize handle
                handle = self._get_resize_handle_at_point(event.x, event.y, selected_obj)
                if handle:
                    self.is_resizing = True
                    self.resize_handle = handle
                    self.drag_start = Point(event.x, event.y)
                    return
            
            # Select object
            obj = self._get_object_at_point(event.x, event.y)
            if obj:
                self.selected_object_id = obj.id
                if self.on_object_select:
                    self.on_object_select(obj.id)
                self.is_dragging = True
                self.drag_start = Point(event.x - obj.x, event.y - obj.y)
            else:
                self.selected_object_id = None
                if self.on_object_select:
                    self.on_object_select(None)
            self.render()
        
        elif self.tool in ['rectangle', 'circle', 'text']:
            # Start drawing new object
            self.drag_start = Point(event.x, event.y)
    
    def _on_mouse_move(self, event):
        """Handle mouse movement"""
        if self.is_preview_mode:
            return
        
        if self.tool == 'select' and self.is_dragging and self.drag_start:
            # Move selected object
            obj = next((o for o in self.objects if o.id == self.selected_object_id), None)
            if obj:
                obj.x = event.x - self.drag_start.x
                obj.y = event.y - self.drag_start.y
                self.render()
        
        elif self.tool == 'select' and self.is_resizing and self.resize_handle and self.drag_start:
            # Resize selected object
            obj = next((o for o in self.objects if o.id == self.selected_object_id), None)
            if obj:
                self._resize_object(obj, event.x, event.y)
                self.render()
    
    def _on_mouse_up(self, event):
        """Handle mouse button release"""
        if self.is_preview_mode:
            return
        
        if self.tool in ['rectangle', 'circle', 'text'] and self.drag_start:
            # Create new object
            from lib.editor_utils import generate_id
            
            width = abs(event.x - self.drag_start.x)
            height = abs(event.y - self.drag_start.y)
            x = min(event.x, self.drag_start.x)
            y = min(event.y, self.drag_start.y)
            
            if width > 5 and height > 5:  # Minimum size
                new_obj = CanvasObject(
                    id=generate_id(),
                    type=self.tool,
                    x=x,
                    y=y,
                    width=width,
                    height=height,
                    zIndex=len(self.objects),
                    fill='#3b82f6' if self.tool != 'text' else None,
                    stroke='#1e40af',
                    strokeWidth=2,
                    visible=True
                )
                
                if self.tool == 'text':
                    new_obj.text = 'Text'
                    new_obj.fontSize = 16
                    new_obj.fill = '#000000'
                
                self.objects.append(new_obj)
                self.selected_object_id = new_obj.id
                
                if self.on_object_select:
                    self.on_object_select(new_obj.id)
                if self.on_objects_change:
                    self.on_objects_change(self.objects)
                
                self.render()
        
        elif self.is_dragging or self.is_resizing:
            if self.on_objects_change:
                self.on_objects_change(self.objects)
        
        self.is_dragging = False
        self.is_resizing = False
        self.drag_start = None
        self.resize_handle = None
    
    def _resize_object(self, obj: CanvasObject, x: float, y: float):
        """Resize an object based on the drag handle"""
        if not self.resize_handle:
            return
        
        handle = self.resize_handle
        
        if 'e' in handle:
            obj.width = max(10, x - obj.x)
        if 'w' in handle:
            new_width = max(10, obj.x + obj.width - x)
            obj.x = obj.x + obj.width - new_width
            obj.width = new_width
        if 's' in handle:
            obj.height = max(10, y - obj.y)
        if 'n' in handle:
            new_height = max(10, obj.y + obj.height - y)
            obj.y = obj.y + obj.height - new_height
            obj.height = new_height
    
    def _on_right_click(self, event):
        """Handle right click"""
        if self.is_preview_mode:
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                self.on_object_event(obj.id, 'right_click')
    
    def _on_double_click(self, event):
        """Handle double click"""
        if self.is_preview_mode:
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                self.on_object_event(obj.id, 'double_left_click')
    
    def _on_mouse_enter(self, event):
        """Handle mouse enter"""
        if self.is_preview_mode:
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                self.on_object_event(obj.id, 'hover_enter')
    
    def _on_mouse_leave(self, event):
        """Handle mouse leave"""
        if self.is_preview_mode:
            # Could track hovered object and trigger hover_exit
            pass
    
    def _on_middle_click(self, event):
        """Handle middle mouse button click"""
        if self.is_preview_mode:
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                self.on_object_event(obj.id, 'middle_click')
    
    def _on_mouse_wheel(self, event):
        """Handle mouse wheel scroll"""
        if self.is_preview_mode:
            obj = self._get_object_at_point(event.x, event.y)
            if obj and self.on_object_event:
                if event.delta > 0:
                    self.on_object_event(obj.id, 'mouse_wheel_up')
                else:
                    self.on_object_event(obj.id, 'mouse_wheel_down')
