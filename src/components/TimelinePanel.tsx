import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Plus } from '@phosphor-icons/react'
import type { Animation, CanvasObject, AnimatableProperty, EasingType } from '@/lib/types'
import { generateId } from '@/lib/editor-utils'

interface TimelinePanelProps {
  animations: Animation[]
  objects: CanvasObject[]
  currentTime: number
  duration: number
  onAnimationsChange: (animations: Animation[]) => void
  onTimeChange: (time: number) => void
}

export default function TimelinePanel({
  animations,
  objects,
  currentTime,
  duration,
  onAnimationsChange,
  onTimeChange,
}: TimelinePanelProps) {
  const [selectedObjectId, setSelectedObjectId] = useState<string>('')
  const [selectedProperty, setSelectedProperty] = useState<AnimatableProperty>('x')
  const [selectedEasing, setSelectedEasing] = useState<EasingType>('linear')
  const [animDuration, setAnimDuration] = useState<number>(1000)
  const [startValue, setStartValue] = useState<number>(0)
  const [endValue, setEndValue] = useState<number>(100)

  const handleAddAnimation = () => {
    if (!selectedObjectId) return

    const newAnimation: Animation = {
      id: generateId(),
      objectId: selectedObjectId,
      property: selectedProperty,
      easing: selectedEasing,
      duration: animDuration,
      startTime: 0,
      keyframes: [
        { id: generateId(), time: 0, property: selectedProperty, value: startValue },
        { id: generateId(), time: animDuration, property: selectedProperty, value: endValue },
      ],
    }

    onAnimationsChange([...animations, newAnimation])
  }

  const handleDeleteAnimation = (id: string) => {
    onAnimationsChange(animations.filter((a) => a.id !== id))
  }

  return (
    <div className="h-64 border-t bg-card flex flex-col">
      <div className="p-3 border-b">
        <h3 className="text-sm font-semibold mb-3">Timeline & Animations</h3>
        
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="col-span-2">
            <Label className="text-xs">Object</Label>
            <Select value={selectedObjectId} onValueChange={setSelectedObjectId}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue placeholder="Select object" />
              </SelectTrigger>
              <SelectContent>
                {objects.map((obj) => (
                  <SelectItem key={obj.id} value={obj.id} className="text-xs">
                    {obj.type} ({obj.id.slice(0, 8)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Property</Label>
            <Select value={selectedProperty} onValueChange={(v) => setSelectedProperty(v as AnimatableProperty)}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="x" className="text-xs">X</SelectItem>
                <SelectItem value="y" className="text-xs">Y</SelectItem>
                <SelectItem value="width" className="text-xs">Width</SelectItem>
                <SelectItem value="height" className="text-xs">Height</SelectItem>
                <SelectItem value="rotation" className="text-xs">Rotation</SelectItem>
                <SelectItem value="opacity" className="text-xs">Opacity</SelectItem>
                <SelectItem value="scale" className="text-xs">Scale</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Easing</Label>
            <Select value={selectedEasing} onValueChange={(v) => setSelectedEasing(v as EasingType)}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="linear" className="text-xs">Linear</SelectItem>
                <SelectItem value="ease_in" className="text-xs">Ease In</SelectItem>
                <SelectItem value="ease_out" className="text-xs">Ease Out</SelectItem>
                <SelectItem value="ease_in_out" className="text-xs">Ease In Out</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <div>
            <Label className="text-xs">Start Value</Label>
            <Input
              type="number"
              value={startValue}
              onChange={(e) => setStartValue(parseFloat(e.target.value))}
              className="text-xs h-8"
            />
          </div>
          <div>
            <Label className="text-xs">End Value</Label>
            <Input
              type="number"
              value={endValue}
              onChange={(e) => setEndValue(parseFloat(e.target.value))}
              className="text-xs h-8"
            />
          </div>
          <div>
            <Label className="text-xs">Duration (ms)</Label>
            <Input
              type="number"
              value={animDuration}
              onChange={(e) => setAnimDuration(parseInt(e.target.value))}
              className="text-xs h-8"
            />
          </div>
          <div className="flex items-end">
            <Button size="sm" onClick={handleAddAnimation} className="w-full h-8">
              <Plus weight="bold" size={14} />
              <span className="ml-1 text-xs">Add</span>
            </Button>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {animations.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-4">
              No animations yet. Create one above.
            </div>
          ) : (
            animations.map((anim) => {
              const obj = objects.find((o) => o.id === anim.objectId)
              return (
                <div
                  key={anim.id}
                  className="bg-muted p-2 rounded text-xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">
                      {obj?.type || 'Unknown'} - {anim.property}
                    </div>
                    <div className="text-muted-foreground">
                      {anim.duration}ms, {anim.easing}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteAnimation(anim.id)}
                    className="h-6"
                  >
                    Delete
                  </Button>
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      <div className="p-3 border-t">
        <div className="flex items-center gap-2">
          <Label className="text-xs">Time: {currentTime}ms</Label>
          <input
            type="range"
            min={0}
            max={duration}
            value={currentTime}
            onChange={(e) => onTimeChange(parseInt(e.target.value))}
            className="flex-1"
          />
        </div>
      </div>
    </div>
  )
}
