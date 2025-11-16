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
  return `# Generated Interface - Auto-generated from Interface Studio
# Import this file and call create_interface() to instantiate the UI

import tkinter as tk
from tkinter import ttk
from typing import Callable, Dict, Any

class GeneratedInterface:
    """Auto-generated interface class"""
    
    def __init__(self, root: tk.Tk):
        self.root = root
        self.canvas = tk.Canvas(root, width=${JSON.stringify((project as any).canvasWidth)}, height=${JSON.stringify((project as any).canvasHeight)}, bg='white')
        self.canvas.pack(fill='both', expand=True)
        self.objects: Dict[str, Any] = {}
        self._create_objects()
        self._bind_events()
    
    def _create_objects(self):
        """Create all canvas objects"""
        # Objects will be created here
        pass
    
    def _bind_events(self):
        """Bind event handlers"""
        # Event bindings will be added here
        pass
    
    # Event handlers (stubs - implement your logic)
${generateEventHandlerStubs(project)}

def create_interface(root: tk.Tk) -> GeneratedInterface:
    """Factory function to create the interface"""
    return GeneratedInterface(root)

# Example usage:
if __name__ == '__main__':
    root = tk.Tk()
    root.title('Generated Interface')
    interface = create_interface(root)
    root.mainloop()
`
}

function generateEventHandlerStubs(project: Record<string, unknown>): string {
  const stubs: string[] = []
  const slides = (project as any).slides || []
  
  slides.forEach((slide: any) => {
    slide.objects?.forEach((obj: any) => {
      obj.events?.forEach((evt: any) => {
        if (evt.action === 'call_callback') {
          stubs.push(`    def on_${obj.id}_${evt.event}(self, event):
        """Handler for ${obj.id} ${evt.event}"""
        pass`)
        }
      })
    })
  })
  
  return stubs.length > 0 ? stubs.join('\n\n') : '    # No callback events defined'
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
