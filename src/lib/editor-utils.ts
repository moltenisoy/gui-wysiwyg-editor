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
  
  return `# -*- coding: utf-8 -*-
"""
Generated Interface - Auto-generated from Interface Studio
Project: ${proj.name || 'Untitled'}
Canvas Size: ${proj.canvasWidth}x${proj.canvasHeight}

This is a standalone Python application using tkinter.
No external JavaScript or web dependencies required.
"""

import tkinter as tk
from tkinter import messagebox
from typing import Dict, Any
import sys
import os

try:
    from PIL import Image, ImageTk
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False
    print("Warning: PIL/Pillow not available. Image support disabled.")


class GeneratedInterface:
    """Auto-generated interface class from Interface Studio"""
    
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("${(proj.name || 'Generated Interface').replace(/"/g, '\\"')}")
        
        self.canvas = tk.Canvas(
            root, 
            width=${proj.canvasWidth}, 
            height=${proj.canvasHeight}, 
            bg="${currentSlide?.background || '#ffffff'}",
            highlightthickness=0
        )
        self.canvas.pack(fill="both", expand=True)
        
        self.objects: Dict[str, Any] = {}
        self.images: Dict[str, Any] = {}
        
        self._create_objects()
        self._bind_events()
    
    def _create_objects(self):
        """Create all canvas objects"""
${generateCanvasObjects(currentSlide, proj)}
    
    def _bind_events(self):
        """Bind event handlers to objects"""
${generateEventBindings(currentSlide)}
    
${generateEventHandlers(currentSlide, proj)}

def main():
    """Main entry point for the application"""
    root = tk.Tk()
    app = GeneratedInterface(root)
    root.mainloop()


if __name__ == "__main__":
    main()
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
    const opacity = obj.opacity || 1
    const visible = obj.visible !== false
    
    if (obj.type === 'rectangle') {
      lines.push(`        # Rectangle: ${objId}`)
      lines.push(`        self.objects["${objId}"] = self.canvas.create_rectangle(`)
      lines.push(`            ${Math.round(obj.x)}, ${Math.round(obj.y)}, ${Math.round(obj.x + obj.width)}, ${Math.round(obj.y + obj.height)},`)
      lines.push(`            fill="${obj.fill || '#000000'}",`)
      lines.push(`            outline="${obj.stroke || ''}",`)
      lines.push(`            width=${obj.strokeWidth || 0},`)
      lines.push(`            tags="${objId}",`)
      lines.push(`            state="${visible ? 'normal' : 'hidden'}"`)
      lines.push(`        )`)
    } else if (obj.type === 'circle') {
      const cx = obj.x + obj.width / 2
      const cy = obj.y + obj.height / 2
      const rx = obj.width / 2
      const ry = obj.height / 2
      lines.push(`        # Circle: ${objId}`)
      lines.push(`        self.objects["${objId}"] = self.canvas.create_oval(`)
      lines.push(`            ${Math.round(cx - rx)}, ${Math.round(cy - ry)}, ${Math.round(cx + rx)}, ${Math.round(cy + ry)},`)
      lines.push(`            fill="${obj.fill || '#000000'}",`)
      lines.push(`            outline="${obj.stroke || ''}",`)
      lines.push(`            width=${obj.strokeWidth || 0},`)
      lines.push(`            tags="${objId}",`)
      lines.push(`            state="${visible ? 'normal' : 'hidden'}"`)
      lines.push(`        )`)
    } else if (obj.type === 'text') {
      const cleanText = (obj.text || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')
      const fontFamily = (obj.fontFamily || 'Arial').replace(/'/g, '')
      const fontSize = Math.round(obj.fontSize || 16)
      const fontWeight = obj.fontWeight === 'bold' ? 'bold' : 'normal'
      
      lines.push(`        # Text: ${objId}`)
      lines.push(`        self.objects["${objId}"] = self.canvas.create_text(`)
      lines.push(`            ${Math.round(obj.x)}, ${Math.round(obj.y)},`)
      lines.push(`            text="${cleanText}",`)
      lines.push(`            fill="${obj.fill || '#000000'}",`)
      lines.push(`            font=("${fontFamily}", ${fontSize}, "${fontWeight}"),`)
      lines.push(`            anchor="nw",`)
      lines.push(`            width=${Math.round(obj.width)},`)
      lines.push(`            tags="${objId}",`)
      lines.push(`            state="${visible ? 'normal' : 'hidden'}"`)
      lines.push(`        )`)
    } else if (obj.type === 'image') {
      lines.push(`        # Image: ${objId}${obj.isAnimatedGif ? ' (Animated GIF)' : ''}`)
      lines.push(`        if PIL_AVAILABLE:`)
      lines.push(`            try:`)
      lines.push(`                img_path = "assets/${objId}.${obj.isAnimatedGif ? 'gif' : 'png'}"`)
      lines.push(`                if not os.path.exists(img_path):`)
      lines.push(`                    img_path = "${objId}.${obj.isAnimatedGif ? 'gif' : 'png'}"`)
      lines.push(`                `)
      lines.push(`                img = Image.open(img_path)`)
      lines.push(`                img = img.resize((${Math.round(obj.width)}, ${Math.round(obj.height)}), Image.Resampling.LANCZOS)`)
      lines.push(`                self.images["${objId}"] = ImageTk.PhotoImage(img)`)
      lines.push(`                self.objects["${objId}"] = self.canvas.create_image(`)
      lines.push(`                    ${Math.round(obj.x)}, ${Math.round(obj.y)},`)
      lines.push(`                    image=self.images["${objId}"],`)
      lines.push(`                    anchor="nw",`)
      lines.push(`                    tags="${objId}",`)
      lines.push(`                    state="${visible ? 'normal' : 'hidden'}"`)
      lines.push(`                )`)
      lines.push(`            except Exception as e:`)
      lines.push(`                print(f"Error loading image ${objId}: {e}")`)
      lines.push(`        else:`)
      lines.push(`            print("PIL not available - cannot load image: ${objId}")`)
    }
    
    if (opacity < 1) {
      lines.push(`        # Opacity: ${opacity} (Note: tkinter has limited opacity support)`)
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
  let hasEvents = false
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    const objId = obj.id.replace(/[^a-zA-Z0-9_]/g, '_')
    
    obj.events.forEach((evt: any) => {
      const tkEvent = mapEventToTkinter(evt.event)
      if (tkEvent) {
        hasEvents = true
        const eventHandlerName = `_handle_${objId}_${evt.event.replace(/-/g, '_')}`
        lines.push(`        self.canvas.tag_bind("${objId}", "${tkEvent}", self.${eventHandlerName})`)
      }
    })
  })
  
  return hasEvents ? lines.join('\n') : '        pass  # No events'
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
  let hasHandlers = false
  
  slide.objects.forEach((obj: any) => {
    if (!obj.events || obj.events.length === 0) return
    
    const objId = obj.id.replace(/[^a-zA-Z0-9_]/g, '_')
    
    obj.events.forEach((evt: any) => {
      hasHandlers = true
      const handlerName = `_handle_${objId}_${evt.event.replace(/-/g, '_')}`
      handlers.push(`    def ${handlerName}(self, event=None):`)
      handlers.push(`        """Handler for ${obj.type} ${evt.event} event"""`)
      
      switch (evt.action) {
        case 'toggle_visibility':
          handlers.push(`        if "${objId}" in self.objects:`)
          handlers.push(`            current_state = self.canvas.itemcget(self.objects["${objId}"], "state")`)
          handlers.push(`            new_state = "hidden" if current_state == "normal" else "normal"`)
          handlers.push(`            self.canvas.itemconfig(self.objects["${objId}"], state=new_state)`)
          break
        case 'change_color':
          const color = evt.params?.color || '#ff0000'
          handlers.push(`        if "${objId}" in self.objects:`)
          handlers.push(`            self.canvas.itemconfig(self.objects["${objId}"], fill="${color}")`)
          break
        case 'change_opacity':
          handlers.push(`        # Opacity change (limited support in tkinter)`)
          handlers.push(`        pass`)
          break
        case 'move_to_position':
          if (typeof evt.params?.x === 'number' && typeof evt.params?.y === 'number') {
            handlers.push(`        if "${objId}" in self.objects:`)
            handlers.push(`            coords = self.canvas.coords(self.objects["${objId}"])`)
            handlers.push(`            dx = ${evt.params.x} - coords[0]`)
            handlers.push(`            dy = ${evt.params.y} - coords[1]`)
            handlers.push(`            self.canvas.move(self.objects["${objId}"], dx, dy)`)
          }
          break
        case 'show_message':
          const message = (evt.params?.message || 'Message').replace(/"/g, '\\"')
          handlers.push(`        messagebox.showinfo("Message", "${message}")`)
          break
        case 'goto_slide':
          handlers.push(`        # Navigate to slide: ${evt.params?.slide_id || 'unknown'}`)
          handlers.push(`        # Implement slide navigation logic`)
          handlers.push(`        pass`)
          break
        case 'play_sound':
          handlers.push(`        # Play sound asset: ${evt.params?.asset_id || 'unknown'}`)
          handlers.push(`        # Requires pygame or playsound library`)
          handlers.push(`        pass`)
          break
        case 'run_script':
          const script = evt.params?.script || 'pass'
          handlers.push(`        # Execute custom script`)
          handlers.push(`        ${script}`)
          break
        default:
          handlers.push(`        # Action: ${evt.action}`)
          handlers.push(`        pass`)
      }
      
      handlers.push('')
    })
  })
  
  return hasHandlers ? handlers.join('\n') : '    # No event handlers'
}

function generateEventHandlerStubs(project: Record<string, unknown>): string {
  return ''
}

export function generateBatchInstaller(): string {
  return `@echo off
REM ========================================
REM Interface Studio - Python Dependency Installer
REM Auto-generated installer script
REM ========================================

setlocal enabledelayedexpansion

echo.
echo ========================================
echo Interface Studio - Dependency Installer
echo ========================================
echo.
echo This script will install the required Python packages
echo for your generated interface application.
echo.

REM Check if Python is installed
echo [1/4] Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo [ERROR] Python is not installed or not in PATH
    echo.
    echo Please install Python 3.8 or higher from:
    echo https://www.python.org/downloads/
    echo.
    echo Make sure to check "Add Python to PATH" during installation!
    echo.
    pause
    exit /b 1
)

for /f "tokens=2" %%a in ('python --version 2^>^&1') do set PYTHON_VERSION=%%a
echo [OK] Python %PYTHON_VERSION% detected
echo.

REM Check if pip is available
echo [2/4] Checking pip installation...
python -m pip --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] pip is not installed
    echo Please reinstall Python with pip included
    pause
    exit /b 1
)
echo [OK] pip is available
echo.

REM Upgrade pip
echo [3/4] Upgrading pip to latest version...
python -m pip install --upgrade pip --quiet
if errorlevel 1 (
    echo [WARNING] Could not upgrade pip, continuing with current version...
) else (
    echo [OK] pip upgraded successfully
)
echo.

REM Install required packages
echo [4/4] Installing required packages...
echo.

echo Installing Pillow (for image support)...
python -m pip install Pillow>=10.0.0
if errorlevel 1 (
    echo [WARNING] Failed to install Pillow
    echo Image support may not work
) else (
    echo [OK] Pillow installed
)

echo.
echo Verifying tkinter (should be included with Python)...
python -c "import tkinter" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] tkinter not found
    echo You may need to install it separately:
    echo   - Windows: pip install tk
    echo   - Linux: sudo apt-get install python3-tk
) else (
    echo [OK] tkinter is available
)

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo You can now run your interface application:
echo.
echo   python generated_interface.py
echo.
echo If you see any errors, check the PYTHON_EXPORT_GUIDE.md
echo for troubleshooting steps.
echo.
pause
`
}

export function generateRequirementsTxt(): string {
  return `# Auto-generated requirements for Interface Studio project
# Install with: pip install -r requirements.txt

# PIL/Pillow - Required for image support
Pillow>=10.0.0

# tkinter is included with Python, no installation needed
# If tkinter is missing, see PYTHON_EXPORT_GUIDE.md for installation instructions
`
}

export function generatePythonReadme(projectName: string): string {
  return `# ${projectName || 'Generated Interface'}

This is a Python/tkinter application generated by Interface Studio.

## Quick Start

1. Install dependencies:
   \`\`\`
   Double-click install_dependencies.bat (Windows)
   OR
   pip install -r requirements.txt
   \`\`\`

2. Run the application:
   \`\`\`
   python generated_interface.py
   \`\`\`

## Files Included

- **generated_interface.py** - Main application file
- **install_dependencies.bat** - Automatic dependency installer (Windows)
- **requirements.txt** - Python package requirements
- **interface_manifest.json** - Project data (for re-importing to Interface Studio)
- **README.md** - This file

## Requirements

- Python 3.8 or higher
- tkinter (included with Python)
- Pillow (for image support) - installed automatically

## Compiling to EXE

To create a standalone executable:

\`\`\`bash
pip install pyinstaller
pyinstaller --noconsole --onefile generated_interface.py
\`\`\`

Your executable will be in the \`dist/\` folder.

## Troubleshooting

**"No module named 'tkinter'"**
- Windows: \`pip install tk\`
- Linux: \`sudo apt-get install python3-tk\`
- macOS: tkinter is included with Python

**Images don't load**
- Create an \`assets/\` folder next to the .py file
- Place your images there with the correct names (see code comments)

**JavaScript errors when running**
- Make sure you're running the .py file, not the .json or .bat file
- Re-export from Interface Studio if the file looks corrupted

For more help, see PYTHON_EXPORT_GUIDE.md in the Interface Studio project.

## Editing the Code

The generated code is fully editable Python. Key sections:

- \`_create_objects()\` - Creates all UI elements
- \`_bind_events()\` - Sets up event handlers
- Event handler methods - Handle user interactions

Feel free to modify the code to add custom functionality!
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
