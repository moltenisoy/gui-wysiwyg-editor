import type { CanvasObject, Point, EasingType, Animation, Keyframe } from './types'

export function generateId(): string {
  return `obj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export function isPointInObject(point: Point, obj: CanvasObject): boolean {
  const { x, y, width, height } = obj
  return point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height
}

export function getObjectBounds(obj: CanvasObject) {
  return {
    left: obj.x,
    top: obj.y,
    right: obj.x + obj.width,
    bottom: obj.y + obj.height,
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function snapToGrid(value: number, gridSize: number = 10): number {
  return Math.round(value / gridSize) * gridSize
}

export function getEasingFunction(easing: EasingType): (t: number) => number {
  switch (easing) {
    case 'linear':
      return (t: number) => t
    case 'ease_in':
      return (t: number) => t * t
    case 'ease_out':
      return (t: number) => t * (2 - t)
    case 'ease_in_out':
      return (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t)
    default:
      return (t: number) => t
  }
}

export function interpolateKeyframes(
  keyframes: Keyframe[],
  time: number,
  easing: EasingType
): number | null {
  if (keyframes.length === 0) return null
  if (keyframes.length === 1) return keyframes[0].value

  const sorted = [...keyframes].sort((a, b) => a.time - b.time)

  if (time <= sorted[0].time) return sorted[0].value
  if (time >= sorted[sorted.length - 1].time) return sorted[sorted.length - 1].value

  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i]
    const next = sorted[i + 1]

    if (time >= current.time && time <= next.time) {
      const duration = next.time - current.time
      const elapsed = time - current.time
      const t = duration > 0 ? elapsed / duration : 0
      const easedT = getEasingFunction(easing)(t)
      return current.value + (next.value - current.value) * easedT
    }
  }

  return sorted[sorted.length - 1].value
}

export function applyAnimationToObject(
  obj: CanvasObject,
  animation: Animation,
  currentTime: number
): CanvasObject {
  const value = interpolateKeyframes(animation.keyframes, currentTime, animation.easing)
  if (value === null) return obj

  const updated = { ...obj }
  
  switch (animation.property) {
    case 'x':
      updated.x = value
      break
    case 'y':
      updated.y = value
      break
    case 'width':
      updated.width = value
      break
    case 'height':
      updated.height = value
      break
    case 'rotation':
      updated.rotation = value
      break
    case 'opacity':
      updated.opacity = clamp(value, 0, 1)
      break
    case 'scale':
      updated.width = obj.width * value
      updated.height = obj.height * value
      break
  }

  return updated
}

export function exportToJSON(project: Record<string, unknown>): string {
  return JSON.stringify(project, null, 2)
}

export function generateInterfaceCode(project: Record<string, unknown>): string {
  const proj = project as any
  const currentSlide = proj.slides?.find((s: any) => s.id === proj.currentSlideId) || proj.slides?.[0]
  
  return `# Generated Interface - Auto-generated from Interface Studio
# Project: ${proj.name || 'Untitled'}
# Canvas Size: ${proj.canvasWidth}x${proj.canvasHeight}

import tkinter as tk
from tkinter import ttk, font as tkFont
from typing import Callable, Dict, Any, Optional
from PIL import Image, ImageTk, ImageFilter
import os
import sys

class GeneratedInterface:
    """Auto-generated interface class from Interface Studio"""
    
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title('${proj.name || 'Generated Interface'}')
        self.canvas = tk.Canvas(
            root, 
            width=${proj.canvasWidth}, 
            height=${proj.canvasHeight}, 
            bg='${currentSlide?.background || '#ffffff'}',
            highlightthickness=0
        )
        self.canvas.pack(fill='both', expand=True)
        self.objects: Dict[str, Any] = {}
        self.images: Dict[str, ImageTk.PhotoImage] = {}
        self.audio_playing: Dict[str, Any] = {}
        
        self._create_objects()
        self._bind_events()
    
    def _create_objects(self):
        """Create all canvas objects"""
${generateCanvasObjects(currentSlide, proj)}
    
    def _bind_events(self):
        """Bind event handlers to objects"""
${generateEventBindings(currentSlide)}
    
${generateEventHandlers(currentSlide, proj)}

def create_interface(root: tk.Tk) -> GeneratedInterface:
    """Factory function to create the interface"""
    return GeneratedInterface(root)

if __name__ == '__main__':
    root = tk.Tk()
    interface = create_interface(root)
    root.mainloop()
`
}

function generateCanvasObjects(slide: any, project: any): string {
  if (!slide?.objects || slide.objects.length === 0) {
    return '        pass  # No objects to create'
  }
  
  const sortedObjects = [...slide.objects].sort((a, b) => a.zIndex - b.zIndex)
  const lines: string[] = []
  
  sortedObjects.forEach((obj: any) => {
    const objId = obj.id.replace(/[^a-zA-Z0-9_]/g, '_')
    
    if (obj.type === 'rectangle') {
      lines.push(`        # Rectangle: ${objId}`)
      lines.push(`        self.objects['${objId}'] = self.canvas.create_rectangle(`)
      lines.push(`            ${obj.x}, ${obj.y}, ${obj.x + obj.width}, ${obj.y + obj.height},`)
      lines.push(`            fill='${obj.fill || '#000000'}',`)
      lines.push(`            outline='${obj.stroke || ''}',`)
      lines.push(`            width=${obj.strokeWidth || 0},`)
      if (obj.shadow?.enabled) {
        lines.push(`            # Shadow: offset(${obj.shadow.offsetX}, ${obj.shadow.offsetY}), blur=${obj.shadow.blur}, color=${obj.shadow.color}`)
      }
      lines.push(`            tags='${objId}'`)
      lines.push(`        )`)
    } else if (obj.type === 'circle') {
      const cx = obj.x + obj.width / 2
      const cy = obj.y + obj.height / 2
      const rx = obj.width / 2
      const ry = obj.height / 2
      lines.push(`        # Circle: ${objId}`)
      lines.push(`        self.objects['${objId}'] = self.canvas.create_oval(`)
      lines.push(`            ${cx - rx}, ${cy - ry}, ${cx + rx}, ${cy + ry},`)
      lines.push(`            fill='${obj.fill || '#000000'}',`)
      lines.push(`            outline='${obj.stroke || ''}',`)
      lines.push(`            width=${obj.strokeWidth || 0},`)
      lines.push(`            tags='${objId}'`)
      lines.push(`        )`)
    } else if (obj.type === 'text') {
      lines.push(`        # Text: ${objId}`)
      lines.push(`        text_font = tkFont.Font(family='${obj.fontFamily || 'Inter'}', size=${obj.fontSize || 16}, weight='${obj.fontWeight || 'normal'}')`)
      lines.push(`        self.objects['${objId}'] = self.canvas.create_text(`)
      lines.push(`            ${obj.x}, ${obj.y},`)
      lines.push(`            text="${(obj.text || '').replace(/"/g, '\\"')}",`)
      lines.push(`            fill='${obj.fill || '#000000'}',`)
      lines.push(`            font=text_font,`)
      lines.push(`            anchor='nw',`)
      lines.push(`            width=${obj.width},`)
      if (obj.shadow?.enabled) {
        lines.push(`            # Shadow: offset(${obj.shadow.offsetX}, ${obj.shadow.offsetY}), blur=${obj.shadow.blur}, color=${obj.shadow.color}`)
      }
      lines.push(`            tags='${objId}'`)
      lines.push(`        )`)
    } else if (obj.type === 'image') {
      lines.push(`        # Image: ${objId}${obj.isAnimatedGif ? ' (Animated GIF)' : ''}`)
      lines.push(`        try:`)
      lines.push(`            # Load image from assets - replace path as needed`)
      lines.push(`            img = Image.open('assets/${objId}.${obj.isAnimatedGif ? 'gif' : 'png'}')`)
      lines.push(`            img = img.resize((${obj.width}, ${obj.height}), Image.Resampling.LANCZOS)`)
      lines.push(`            self.images['${objId}'] = ImageTk.PhotoImage(img)`)
      lines.push(`            self.objects['${objId}'] = self.canvas.create_image(`)
      lines.push(`                ${obj.x}, ${obj.y},`)
      lines.push(`                image=self.images['${objId}'],`)
      lines.push(`                anchor='nw',`)
      lines.push(`                tags='${objId}'`)
      lines.push(`            )`)
      lines.push(`        except Exception as e:`)
      lines.push(`            print(f"Error loading image ${objId}: {e}")`)
    }
    
    if (obj.rotation && obj.rotation !== 0) {
      lines.push(`        # Rotation: ${obj.rotation}° (Note: Manual implementation needed for rotation)`)
    }
    
    lines.push('')
  })
  
  return lines.map(l => l).join('\n')
}

function generateEventBindings(slide: any): string {
  if (!slide?.objects) return '        pass  # No events'
  
  const lines: string[] = []
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    const objId = obj.id.replace(/[^a-zA-Z0-9_]/g, '_')
    
    obj.events.forEach((evt: any) => {
      const tkEvent = mapEventToTkinter(evt.event)
      if (tkEvent) {
        lines.push(`        self.canvas.tag_bind('${objId}', '${tkEvent}', lambda e, obj_id='${objId}', evt_type='${evt.event}': self._handle_${objId}_${evt.event.replace(/-/g, '_')}(e))`)
      }
    })
  })
  
  return lines.length > 0 ? lines.join('\n') : '        pass  # No events'
}

function mapEventToTkinter(eventType: string): string {
  const map: Record<string, string> = {
    'left_click': '<Button-1>',
    'double_left_click': '<Double-Button-1>',
    'right_click': '<Button-3>',
    'double_right_click': '<Double-Button-3>',
    'middle_click': '<Button-2>',
    'double_middle_click': '<Double-Button-2>',
    'hover_enter': '<Enter>',
    'hover_exit': '<Leave>',
    'mouse_wheel_up': '<MouseWheel>',
    'mouse_wheel_down': '<MouseWheel>',
  }
  return map[eventType] || ''
}

function generateEventHandlers(slide: any, project: any): string {
  if (!slide?.objects) return '    # No event handlers'
  
  const handlers: string[] = []
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    const objId = obj.id.replace(/[^a-zA-Z0-9_]/g, '_')
    
    obj.events.forEach((evt: any) => {
      const handlerName = `_handle_${objId}_${evt.event.replace(/-/g, '_')}`
      handlers.push(`    def ${handlerName}(self, event):`)
      handlers.push(`        """Handler for ${obj.type} ${evt.event} event"""`)
      
      switch (evt.action) {
        case 'toggle_visibility':
          handlers.push(`        current_state = self.canvas.itemcget(self.objects['${objId}'], 'state')`)
          handlers.push(`        new_state = 'hidden' if current_state == 'normal' else 'normal'`)
          handlers.push(`        self.canvas.itemconfig(self.objects['${objId}'], state=new_state)`)
          break
        case 'change_color':
          const color = evt.params?.color || '#ff0000'
          handlers.push(`        self.canvas.itemconfig(self.objects['${objId}'], fill='${color}')`)
          break
        case 'show_message':
          const message = evt.params?.message || 'Message'
          handlers.push(`        print("${message}")`)
          break
        case 'goto_slide':
          handlers.push(`        # Navigate to slide: ${evt.params?.slide_id || 'unknown'}`)
          handlers.push(`        pass  # Implement slide navigation`)
          break
        case 'play_sound':
          handlers.push(`        # Play sound asset: ${evt.params?.asset_id || 'unknown'}`)
          handlers.push(`        # Requires pygame or playsound library`)
          handlers.push(`        pass`)
          break
        case 'run_script':
          handlers.push(`        # Execute custom script`)
          handlers.push(`        ${evt.params?.script || 'pass'}`)
          break
        default:
          handlers.push(`        # Action: ${evt.action}`)
          handlers.push(`        pass`)
      }
      
      handlers.push('')
    })
  })
  
  return handlers.length > 0 ? handlers.join('\n') : '    # No event handlers'
}

function generateEventHandlerStubs(project: Record<string, unknown>): string {
  return ''
}

export function generateBatchInstaller(): string {
  return `@echo off
REM Auto-generated installer for Interface Studio project
REM This script installs all required Python dependencies

echo ========================================
echo Interface Studio - Dependency Installer
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo Python detected. Installing dependencies...
echo.

REM Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip

REM Install required packages
echo.
echo Installing Pillow (PIL)...
python -m pip install Pillow

echo.
echo Installing tkinter support (should be included with Python)...
python -m pip install tk || echo tkinter is built-in, skipping...

echo.
echo ========================================
echo Installation complete!
echo ========================================
echo.
echo You can now run your interface with:
echo   python generated_interface.py
echo.
pause
`
}

export function generateRequirementsTxt(): string {
  return `# Auto-generated requirements for Interface Studio project
# Install with: pip install -r requirements.txt

Pillow>=10.0.0
`
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
