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

export function generateInterfaceCode(project: Record<string, unknown>, language: string = 'python'): string {
  switch (language) {
    case 'javascript':
      return generateJavaScriptCode(project)
    case 'typescript':
      return generateTypeScriptCode(project)
    case 'html':
      return generateHTMLCode(project)
    case 'react':
      return generateReactCode(project)
    case 'python':
    default:
      return generatePythonCode(project)
  }
}

function generatePythonCode(project: Record<string, unknown>): string {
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

function generateJavaScriptCode(project: Record<string, unknown>): string {
  const proj = project as any
  const currentSlide = proj.slides?.find((s: any) => s.id === proj.currentSlideId) || proj.slides?.[0]
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${proj.name || 'Generated Interface'}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f0f0f0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        canvas {
            background: ${currentSlide?.background || '#ffffff'};
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
    </style>
</head>
<body>
    <canvas id="canvas" width="${proj.canvasWidth}" height="${proj.canvasHeight}"></canvas>
    
    <script>
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        
        class GeneratedInterface {
            constructor() {
                this.objects = [];
                this.images = {};
                this.setupObjects();
                this.bindEvents();
                this.render();
            }
            
            setupObjects() {
${generateJSObjects(currentSlide)}
            }
            
            bindEvents() {
${generateJSEvents(currentSlide)}
            }
            
            render() {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '${currentSlide?.background || '#ffffff'}';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                this.objects.forEach(obj => {
                    if (!obj.visible) return;
                    
                    ctx.save();
                    ctx.globalAlpha = obj.opacity || 1;
                    
                    if (obj.rotation) {
                        ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                        ctx.rotate(obj.rotation * Math.PI / 180);
                        ctx.translate(-(obj.x + obj.width / 2), -(obj.y + obj.height / 2));
                    }
                    
                    switch(obj.type) {
                        case 'rectangle':
                            ctx.fillStyle = obj.fill || '#000';
                            ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
                            if (obj.stroke) {
                                ctx.strokeStyle = obj.stroke;
                                ctx.lineWidth = obj.strokeWidth || 1;
                                ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
                            }
                            break;
                            
                        case 'circle':
                            ctx.beginPath();
                            ctx.ellipse(
                                obj.x + obj.width / 2, 
                                obj.y + obj.height / 2, 
                                obj.width / 2, 
                                obj.height / 2, 
                                0, 0, Math.PI * 2
                            );
                            ctx.fillStyle = obj.fill || '#000';
                            ctx.fill();
                            if (obj.stroke) {
                                ctx.strokeStyle = obj.stroke;
                                ctx.lineWidth = obj.strokeWidth || 1;
                                ctx.stroke();
                            }
                            break;
                            
                        case 'text':
                            ctx.fillStyle = obj.fill || '#000';
                            ctx.font = \`\${obj.fontWeight || 'normal'} \${obj.fontSize || 16}px \${obj.fontFamily || 'sans-serif'}\`;
                            ctx.fillText(obj.text || '', obj.x, obj.y + (obj.fontSize || 16));
                            break;
                            
                        case 'image':
                            if (this.images[obj.id]) {
                                ctx.drawImage(this.images[obj.id], obj.x, obj.y, obj.width, obj.height);
                            }
                            break;
                    }
                    
                    ctx.restore();
                });
            }
${generateJSEventHandlers(currentSlide)}
        }
        
        new GeneratedInterface();
    </script>
</body>
</html>`
}

function generateJSObjects(slide: any): string {
  if (!slide?.objects || slide.objects.length === 0) {
    return '                // No objects'
  }
  
  const lines: string[] = []
  const sortedObjects = [...slide.objects].sort((a, b) => a.zIndex - b.zIndex)
  
  sortedObjects.forEach((obj: any) => {
    lines.push(`                this.objects.push({`)
    lines.push(`                    id: '${obj.id}',`)
    lines.push(`                    type: '${obj.type}',`)
    lines.push(`                    x: ${obj.x},`)
    lines.push(`                    y: ${obj.y},`)
    lines.push(`                    width: ${obj.width},`)
    lines.push(`                    height: ${obj.height},`)
    lines.push(`                    rotation: ${obj.rotation || 0},`)
    lines.push(`                    opacity: ${obj.opacity || 1},`)
    lines.push(`                    visible: ${obj.visible !== false},`)
    lines.push(`                    fill: '${obj.fill || '#000000'}',`)
    if (obj.stroke) lines.push(`                    stroke: '${obj.stroke}',`)
    if (obj.strokeWidth) lines.push(`                    strokeWidth: ${obj.strokeWidth},`)
    if (obj.text) lines.push(`                    text: ${JSON.stringify(obj.text)},`)
    if (obj.fontSize) lines.push(`                    fontSize: ${obj.fontSize},`)
    if (obj.fontFamily) lines.push(`                    fontFamily: '${obj.fontFamily}',`)
    if (obj.fontWeight) lines.push(`                    fontWeight: '${obj.fontWeight}',`)
    lines.push(`                    events: ${JSON.stringify(obj.events || [])}`)
    lines.push(`                });`)
    lines.push('')
  })
  
  return lines.join('\n')
}

function generateJSEvents(slide: any): string {
  if (!slide?.objects) return '                // No events'
  
  const lines: string[] = []
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    obj.events.forEach((evt: any) => {
      const jsEvent = mapEventToJS(evt.event)
      if (jsEvent) {
        lines.push(`                canvas.addEventListener('${jsEvent}', (e) => {`)
        lines.push(`                    const rect = canvas.getBoundingClientRect();`)
        lines.push(`                    const x = e.clientX - rect.left;`)
        lines.push(`                    const y = e.clientY - rect.top;`)
        lines.push(`                    const obj = this.objects.find(o => o.id === '${obj.id}');`)
        lines.push(`                    if (obj && x >= obj.x && x <= obj.x + obj.width && y >= obj.y && y <= obj.y + obj.height) {`)
        lines.push(`                        this.handle_${obj.id.replace(/[^a-zA-Z0-9_]/g, '_')}_${evt.event.replace(/-/g, '_')}(obj);`)
        lines.push(`                    }`)
        lines.push(`                });`)
      }
    })
  })
  
  return lines.length > 0 ? lines.join('\n') : '                // No events'
}

function mapEventToJS(eventType: string): string {
  const map: Record<string, string> = {
    'left_click': 'click',
    'double_left_click': 'dblclick',
    'right_click': 'contextmenu',
    'hover_enter': 'mousemove',
    'hover_exit': 'mouseout',
  }
  return map[eventType] || ''
}

function generateJSEventHandlers(slide: any): string {
  if (!slide?.objects) return '            // No event handlers'
  
  const handlers: string[] = []
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    obj.events.forEach((evt: any) => {
      const handlerName = `handle_${obj.id.replace(/[^a-zA-Z0-9_]/g, '_')}_${evt.event.replace(/-/g, '_')}`
      handlers.push(`            ${handlerName}(obj) {`)
      
      switch (evt.action) {
        case 'toggle_visibility':
          handlers.push(`                obj.visible = !obj.visible;`)
          handlers.push(`                this.render();`)
          break
        case 'change_color':
          const color = evt.params?.color || '#ff0000'
          handlers.push(`                obj.fill = '${color}';`)
          handlers.push(`                this.render();`)
          break
        case 'show_message':
          const message = evt.params?.message || 'Message'
          handlers.push(`                alert('${message}');`)
          break
        default:
          handlers.push(`                // Action: ${evt.action}`)
      }
      
      handlers.push(`            }`)
      handlers.push('')
    })
  })
  
  return handlers.length > 0 ? handlers.join('\n') : '            // No event handlers'
}

function generateTypeScriptCode(project: Record<string, unknown>): string {
  const proj = project as any
  const currentSlide = proj.slides?.find((s: any) => s.id === proj.currentSlideId) || proj.slides?.[0]
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${proj.name || 'Generated Interface'}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f0f0f0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }
        canvas {
            background: ${currentSlide?.background || '#ffffff'};
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
    </style>
</head>
<body>
    <canvas id="canvas" width="${proj.canvasWidth}" height="${proj.canvasHeight}"></canvas>
    
    <script type="module">
        // TypeScript version - compile with: tsc interface.ts
        
        interface CanvasObject {
            id: string;
            type: 'rectangle' | 'circle' | 'text' | 'image';
            x: number;
            y: number;
            width: number;
            height: number;
            rotation?: number;
            opacity?: number;
            visible: boolean;
            fill?: string;
            stroke?: string;
            strokeWidth?: number;
            text?: string;
            fontSize?: number;
            fontFamily?: string;
            fontWeight?: string;
            events: any[];
        }
        
        class GeneratedInterface {
            private canvas: HTMLCanvasElement;
            private ctx: CanvasRenderingContext2D;
            private objects: CanvasObject[] = [];
            private images: Map<string, HTMLImageElement> = new Map();
            
            constructor(canvasId: string) {
                const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
                const ctx = canvas.getContext('2d');
                
                if (!canvas || !ctx) {
                    throw new Error('Canvas not found');
                }
                
                this.canvas = canvas;
                this.ctx = ctx;
                
                this.setupObjects();
                this.bindEvents();
                this.render();
            }
            
            private setupObjects(): void {
${generateTSObjects(currentSlide)}
            }
            
            private bindEvents(): void {
${generateTSEvents(currentSlide)}
            }
            
            private render(): void {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.ctx.fillStyle = '${currentSlide?.background || '#ffffff'}';
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                
                this.objects.forEach(obj => {
                    if (!obj.visible) return;
                    
                    this.ctx.save();
                    this.ctx.globalAlpha = obj.opacity || 1;
                    
                    if (obj.rotation) {
                        this.ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                        this.ctx.rotate(obj.rotation * Math.PI / 180);
                        this.ctx.translate(-(obj.x + obj.width / 2), -(obj.y + obj.height / 2));
                    }
                    
                    switch(obj.type) {
                        case 'rectangle':
                            this.ctx.fillStyle = obj.fill || '#000';
                            this.ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
                            if (obj.stroke) {
                                this.ctx.strokeStyle = obj.stroke;
                                this.ctx.lineWidth = obj.strokeWidth || 1;
                                this.ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
                            }
                            break;
                            
                        case 'circle':
                            this.ctx.beginPath();
                            this.ctx.ellipse(
                                obj.x + obj.width / 2, 
                                obj.y + obj.height / 2, 
                                obj.width / 2, 
                                obj.height / 2, 
                                0, 0, Math.PI * 2
                            );
                            this.ctx.fillStyle = obj.fill || '#000';
                            this.ctx.fill();
                            if (obj.stroke) {
                                this.ctx.strokeStyle = obj.stroke;
                                this.ctx.lineWidth = obj.strokeWidth || 1;
                                this.ctx.stroke();
                            }
                            break;
                            
                        case 'text':
                            this.ctx.fillStyle = obj.fill || '#000';
                            this.ctx.font = \`\${obj.fontWeight || 'normal'} \${obj.fontSize || 16}px \${obj.fontFamily || 'sans-serif'}\`;
                            this.ctx.fillText(obj.text || '', obj.x, obj.y + (obj.fontSize || 16));
                            break;
                            
                        case 'image':
                            const img = this.images.get(obj.id);
                            if (img) {
                                this.ctx.drawImage(img, obj.x, obj.y, obj.width, obj.height);
                            }
                            break;
                    }
                    
                    this.ctx.restore();
                });
            }
${generateTSEventHandlers(currentSlide)}
        }
        
        new GeneratedInterface('canvas');
    </script>
</body>
</html>`
}

function generateTSObjects(slide: any): string {
  return generateJSObjects(slide)
}

function generateTSEvents(slide: any): string {
  return generateJSEvents(slide)
}

function generateTSEventHandlers(slide: any): string {
  return generateJSEventHandlers(slide).replace(/handle_/g, 'private handle_').replace(/\(obj\)/g, '(obj: CanvasObject): void')
}

function generateHTMLCode(project: Record<string, unknown>): string {
  const proj = project as any
  const currentSlide = proj.slides?.find((s: any) => s.id === proj.currentSlideId) || proj.slides?.[0]
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${proj.name || 'Generated Interface'}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: #f0f0f0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        
        .container {
            width: ${proj.canvasWidth}px;
            height: ${proj.canvasHeight}px;
            background: ${currentSlide?.background || '#ffffff'};
            position: relative;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        
${generateHTMLStyles(currentSlide)}
    </style>
</head>
<body>
    <div class="container">
${generateHTMLElements(currentSlide)}
    </div>
    
    <script>
${generateHTMLScripts(currentSlide)}
    </script>
</body>
</html>`
}

function generateHTMLStyles(slide: any): string {
  if (!slide?.objects || slide.objects.length === 0) return ''
  
  const lines: string[] = []
  const sortedObjects = [...slide.objects].sort((a, b) => a.zIndex - b.zIndex)
  
  sortedObjects.forEach((obj: any, idx: number) => {
    const className = `.obj-${obj.id.replace(/[^a-zA-Z0-9_]/g, '-')}`
    lines.push(`        ${className} {`)
    lines.push(`            position: absolute;`)
    lines.push(`            left: ${obj.x}px;`)
    lines.push(`            top: ${obj.y}px;`)
    lines.push(`            width: ${obj.width}px;`)
    lines.push(`            height: ${obj.height}px;`)
    lines.push(`            opacity: ${obj.opacity || 1};`)
    lines.push(`            z-index: ${obj.zIndex || idx};`)
    
    if (obj.rotation) {
      lines.push(`            transform: rotate(${obj.rotation}deg);`)
    }
    
    if (obj.type === 'rectangle' || obj.type === 'circle') {
      lines.push(`            background: ${obj.fill || '#000000'};`)
      if (obj.stroke) {
        lines.push(`            border: ${obj.strokeWidth || 1}px solid ${obj.stroke};`)
      }
      if (obj.type === 'circle') {
        lines.push(`            border-radius: 50%;`)
      }
    } else if (obj.type === 'text') {
      lines.push(`            color: ${obj.fill || '#000000'};`)
      lines.push(`            font-size: ${obj.fontSize || 16}px;`)
      lines.push(`            font-family: ${obj.fontFamily || 'sans-serif'};`)
      lines.push(`            font-weight: ${obj.fontWeight || 'normal'};`)
      lines.push(`            display: flex;`)
      lines.push(`            align-items: flex-start;`)
    }
    
    if (!obj.visible) {
      lines.push(`            display: none;`)
    }
    
    lines.push(`        }`)
    lines.push('')
  })
  
  return lines.join('\n')
}

function generateHTMLElements(slide: any): string {
  if (!slide?.objects || slide.objects.length === 0) {
    return '        <!-- No objects -->'
  }
  
  const lines: string[] = []
  const sortedObjects = [...slide.objects].sort((a, b) => a.zIndex - b.zIndex)
  
  sortedObjects.forEach((obj: any) => {
    const className = `obj-${obj.id.replace(/[^a-zA-Z0-9_]/g, '-')}`
    const dataId = obj.id
    
    if (obj.type === 'text') {
      lines.push(`        <div class="${className}" data-id="${dataId}">${obj.text || ''}</div>`)
    } else if (obj.type === 'image') {
      lines.push(`        <img class="${className}" data-id="${dataId}" src="assets/${dataId}.png" alt="${obj.id}" />`)
    } else {
      lines.push(`        <div class="${className}" data-id="${dataId}"></div>`)
    }
  })
  
  return lines.join('\n')
}

function generateHTMLScripts(slide: any): string {
  if (!slide?.objects) return '        // No event handlers'
  
  const lines: string[] = []
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    const className = `obj-${obj.id.replace(/[^a-zA-Z0-9_]/g, '-')}`
    
    obj.events.forEach((evt: any) => {
      const jsEvent = mapEventToJS(evt.event)
      if (jsEvent) {
        lines.push(`        document.querySelector('.${className}').addEventListener('${jsEvent}', function() {`)
        
        switch (evt.action) {
          case 'toggle_visibility':
            lines.push(`            this.style.display = this.style.display === 'none' ? 'block' : 'none';`)
            break
          case 'change_color':
            const color = evt.params?.color || '#ff0000'
            lines.push(`            this.style.background = '${color}';`)
            break
          case 'show_message':
            const message = evt.params?.message || 'Message'
            lines.push(`            alert('${message}');`)
            break
          default:
            lines.push(`            // Action: ${evt.action}`)
        }
        
        lines.push(`        });`)
        lines.push('')
      }
    })
  })
  
  return lines.length > 0 ? lines.join('\n') : '        // No event handlers'
}

function generateReactCode(project: Record<string, unknown>): string {
  const proj = project as any
  const currentSlide = proj.slides?.find((s: any) => s.id === proj.currentSlideId) || proj.slides?.[0]
  
  return `// Generated React Component - Auto-generated from Interface Studio
// Project: ${proj.name || 'Untitled'}

import { useState, useRef, useEffect } from 'react'

interface CanvasObject {
  id: string
  type: 'rectangle' | 'circle' | 'text' | 'image'
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  opacity?: number
  visible: boolean
  fill?: string
  stroke?: string
  strokeWidth?: number
  text?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  events: any[]
}

export default function GeneratedInterface() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [objects] = useState<CanvasObject[]>([
${generateReactObjects(currentSlide)}
  ])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    render(ctx)
  }, [objects])
  
  const render = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ${proj.canvasWidth}, ${proj.canvasHeight})
    ctx.fillStyle = '${currentSlide?.background || '#ffffff'}'
    ctx.fillRect(0, 0, ${proj.canvasWidth}, ${proj.canvasHeight})
    
    objects.forEach(obj => {
      if (!obj.visible) return
      
      ctx.save()
      ctx.globalAlpha = obj.opacity || 1
      
      if (obj.rotation) {
        ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2)
        ctx.rotate(obj.rotation * Math.PI / 180)
        ctx.translate(-(obj.x + obj.width / 2), -(obj.y + obj.height / 2))
      }
      
      switch(obj.type) {
        case 'rectangle':
          ctx.fillStyle = obj.fill || '#000'
          ctx.fillRect(obj.x, obj.y, obj.width, obj.height)
          if (obj.stroke) {
            ctx.strokeStyle = obj.stroke
            ctx.lineWidth = obj.strokeWidth || 1
            ctx.strokeRect(obj.x, obj.y, obj.width, obj.height)
          }
          break
          
        case 'circle':
          ctx.beginPath()
          ctx.ellipse(
            obj.x + obj.width / 2, 
            obj.y + obj.height / 2, 
            obj.width / 2, 
            obj.height / 2, 
            0, 0, Math.PI * 2
          )
          ctx.fillStyle = obj.fill || '#000'
          ctx.fill()
          if (obj.stroke) {
            ctx.strokeStyle = obj.stroke
            ctx.lineWidth = obj.strokeWidth || 1
            ctx.stroke()
          }
          break
          
        case 'text':
          ctx.fillStyle = obj.fill || '#000'
          ctx.font = \`\${obj.fontWeight || 'normal'} \${obj.fontSize || 16}px \${obj.fontFamily || 'sans-serif'}\`
          ctx.fillText(obj.text || '', obj.x, obj.y + (obj.fontSize || 16))
          break
      }
      
      ctx.restore()
    })
  }
  
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: '#f0f0f0'
    }}>
      <canvas 
        ref={canvasRef}
        width={${proj.canvasWidth}}
        height={${proj.canvasHeight}}
        style={{ 
          background: '${currentSlide?.background || '#ffffff'}',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}
      />
    </div>
  )
}`
}

function generateReactObjects(slide: any): string {
  if (!slide?.objects || slide.objects.length === 0) {
    return '    // No objects'
  }
  
  const lines: string[] = []
  const sortedObjects = [...slide.objects].sort((a, b) => a.zIndex - b.zIndex)
  
  sortedObjects.forEach((obj: any, idx: number) => {
    lines.push(`    {`)
    lines.push(`      id: '${obj.id}',`)
    lines.push(`      type: '${obj.type}',`)
    lines.push(`      x: ${obj.x},`)
    lines.push(`      y: ${obj.y},`)
    lines.push(`      width: ${obj.width},`)
    lines.push(`      height: ${obj.height},`)
    lines.push(`      rotation: ${obj.rotation || 0},`)
    lines.push(`      opacity: ${obj.opacity || 1},`)
    lines.push(`      visible: ${obj.visible !== false},`)
    lines.push(`      fill: '${obj.fill || '#000000'}',`)
    if (obj.stroke) lines.push(`      stroke: '${obj.stroke}',`)
    if (obj.strokeWidth) lines.push(`      strokeWidth: ${obj.strokeWidth},`)
    if (obj.text) lines.push(`      text: ${JSON.stringify(obj.text)},`)
    if (obj.fontSize) lines.push(`      fontSize: ${obj.fontSize},`)
    if (obj.fontFamily) lines.push(`      fontFamily: '${obj.fontFamily}',`)
    if (obj.fontWeight) lines.push(`      fontWeight: '${obj.fontWeight}',`)
    lines.push(`      events: []`)
    lines.push(`    }${idx < sortedObjects.length - 1 ? ',' : ''}`)
  })
  
  return lines.join('\n')
}
