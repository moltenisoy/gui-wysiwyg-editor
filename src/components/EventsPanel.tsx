import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Plus, Trash, MouseSimple, Hand, ArrowsClockwise } from '@phosphor-icons/react'
import type { EventMapping, EventType, ActionType } from '@/lib/types'
import { generateId } from '@/lib/editor-utils'

interface EventsPanelProps {
  events: EventMapping[]
  onEventsChange: (events: EventMapping[]) => void
  slides: Array<{ id: string; name: string }>
  assets?: Array<{ id: string; name: string; type: string }>
}

export default function EventsPanel({ events, onEventsChange, slides, assets = [] }: EventsPanelProps) {
  const [selectedEvent, setSelectedEvent] = useState<EventType>('left_click')
  const [selectedAction, setSelectedAction] = useState<ActionType>('toggle_visibility')
  const [targetSlideId, setTargetSlideId] = useState<string>('')
  const [colorValue, setColorValue] = useState<string>('#3b82f6')
  const [opacityValue, setOpacityValue] = useState<string>('1')
  const [positionX, setPositionX] = useState<string>('0')
  const [positionY, setPositionY] = useState<string>('0')
  const [scaleValue, setScaleValue] = useState<string>('1')
  const [rotationValue, setRotationValue] = useState<string>('0')
  const [messageText, setMessageText] = useState<string>('')
  const [scriptCode, setScriptCode] = useState<string>('')
  const [soundAssetId, setSoundAssetId] = useState<string>('')

  const handleAddEvent = () => {
    let params: Record<string, unknown> = {}
    
    switch (selectedAction) {
      case 'goto_slide':
        params = { slide_id: targetSlideId }
        break
      case 'change_color':
        params = { color: colorValue }
        break
      case 'change_opacity':
        params = { opacity: parseFloat(opacityValue) }
        break
      case 'move_to_position':
        params = { x: parseFloat(positionX), y: parseFloat(positionY) }
        break
      case 'scale_object':
        params = { scale: parseFloat(scaleValue) }
        break
      case 'rotate_object':
        params = { rotation: parseFloat(rotationValue) }
        break
      case 'show_message':
        params = { message: messageText }
        break
      case 'run_script':
        params = { script: scriptCode }
        break
      case 'play_sound':
        params = { asset_id: soundAssetId }
        break
    }

    const newEvent: EventMapping = {
      id: generateId(),
      event: selectedEvent,
      action: selectedAction,
      params,
    }
    onEventsChange([...events, newEvent])
  }

  const handleDeleteEvent = (id: string) => {
    onEventsChange(events.filter((e) => e.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <MouseSimple weight="bold" className="text-primary" />
        <h3 className="text-sm font-semibold">Event Triggers</h3>
      </div>

      <div className="bg-muted/50 p-3 rounded-md space-y-3">
        <div>
          <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
            <Hand size={12} weight="bold" />
            Trigger Event
          </Label>
          <Select value={selectedEvent} onValueChange={(v) => setSelectedEvent(v as EventType)}>
            <SelectTrigger className="text-xs h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left_click" className="text-xs">🖱️ Left Click</SelectItem>
              <SelectItem value="double_left_click" className="text-xs">🖱️🖱️ Double Left Click</SelectItem>
              <SelectItem value="left_hold" className="text-xs">🖱️⏱️ Left Click Hold</SelectItem>
              <SelectItem value="right_click" className="text-xs">🖱️ Right Click</SelectItem>
              <SelectItem value="double_right_click" className="text-xs">🖱️🖱️ Double Right Click</SelectItem>
              <SelectItem value="right_hold" className="text-xs">🖱️⏱️ Right Click Hold</SelectItem>
              <SelectItem value="middle_click" className="text-xs">🖱️ Middle Click</SelectItem>
              <SelectItem value="double_middle_click" className="text-xs">🖱️🖱️ Double Middle Click</SelectItem>
              <SelectItem value="middle_hold" className="text-xs">🖱️⏱️ Middle Click Hold</SelectItem>
              <SelectItem value="hover_enter" className="text-xs">👆 Mouse Enter</SelectItem>
              <SelectItem value="hover_exit" className="text-xs">👋 Mouse Exit</SelectItem>
              <SelectItem value="mouse_wheel_up" className="text-xs">🔄⬆️ Wheel Up</SelectItem>
              <SelectItem value="mouse_wheel_down" className="text-xs">🔄⬇️ Wheel Down</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <div>
          <Label className="text-xs font-semibold mb-2 flex items-center gap-1">
            <ArrowsClockwise size={12} weight="bold" />
            Response Action
          </Label>
          <Select value={selectedAction} onValueChange={(v) => setSelectedAction(v as ActionType)}>
            <SelectTrigger className="text-xs h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="toggle_visibility" className="text-xs">👁️ Toggle Visibility</SelectItem>
              <SelectItem value="change_color" className="text-xs">🎨 Change Color</SelectItem>
              <SelectItem value="change_opacity" className="text-xs">💫 Change Opacity</SelectItem>
              <SelectItem value="move_to_position" className="text-xs">📍 Move to Position</SelectItem>
              <SelectItem value="scale_object" className="text-xs">🔍 Scale Object</SelectItem>
              <SelectItem value="rotate_object" className="text-xs">🔄 Rotate Object</SelectItem>
              <SelectItem value="play_animation" className="text-xs">▶️ Play Animation</SelectItem>
              <SelectItem value="play_sound" className="text-xs">🔊 Play Sound</SelectItem>
              <SelectItem value="goto_slide" className="text-xs">📄 Go to Slide</SelectItem>
              <SelectItem value="show_message" className="text-xs">💬 Show Message</SelectItem>
              <SelectItem value="run_script" className="text-xs">⚙️ Run Script</SelectItem>
              <SelectItem value="call_callback" className="text-xs">🔗 Call Callback</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {selectedAction === 'goto_slide' && (
          <div>
            <Label className="text-xs">Target Slide</Label>
            <Select value={targetSlideId} onValueChange={setTargetSlideId}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue placeholder="Select slide" />
              </SelectTrigger>
              <SelectContent>
                {slides.map((slide) => (
                  <SelectItem key={slide.id} value={slide.id} className="text-xs">
                    {slide.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {selectedAction === 'change_color' && (
          <div>
            <Label className="text-xs">Color</Label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={colorValue}
                onChange={(e) => setColorValue(e.target.value)}
                className="h-8 w-16"
              />
              <Input
                type="text"
                value={colorValue}
                onChange={(e) => setColorValue(e.target.value)}
                className="h-8 flex-1 text-xs"
              />
            </div>
          </div>
        )}

        {selectedAction === 'change_opacity' && (
          <div>
            <Label className="text-xs">Opacity (0-1)</Label>
            <Input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={opacityValue}
              onChange={(e) => setOpacityValue(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
        )}

        {selectedAction === 'move_to_position' && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">X Position</Label>
              <Input
                type="number"
                value={positionX}
                onChange={(e) => setPositionX(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div>
              <Label className="text-xs">Y Position</Label>
              <Input
                type="number"
                value={positionY}
                onChange={(e) => setPositionY(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>
        )}

        {selectedAction === 'scale_object' && (
          <div>
            <Label className="text-xs">Scale Factor</Label>
            <Input
              type="number"
              min="0.1"
              step="0.1"
              value={scaleValue}
              onChange={(e) => setScaleValue(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
        )}

        {selectedAction === 'rotate_object' && (
          <div>
            <Label className="text-xs">Rotation (degrees)</Label>
            <Input
              type="number"
              value={rotationValue}
              onChange={(e) => setRotationValue(e.target.value)}
              className="h-8 text-xs"
            />
          </div>
        )}

        {selectedAction === 'show_message' && (
          <div>
            <Label className="text-xs">Message Text</Label>
            <Input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Enter message..."
              className="h-8 text-xs"
            />
          </div>
        )}

        {selectedAction === 'run_script' && (
          <div>
            <Label className="text-xs">Python Script</Label>
            <textarea
              value={scriptCode}
              onChange={(e) => setScriptCode(e.target.value)}
              placeholder="print('Hello')"
              className="w-full h-16 text-xs p-2 border rounded-md font-mono resize-none"
            />
          </div>
        )}

        {selectedAction === 'play_sound' && (
          <div>
            <Label className="text-xs">Audio File</Label>
            <Select value={soundAssetId} onValueChange={setSoundAssetId}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue placeholder="Select audio" />
              </SelectTrigger>
              <SelectContent>
                {assets.filter(a => a.type === 'audio').map((asset) => (
                  <SelectItem key={asset.id} value={asset.id} className="text-xs">
                    {asset.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Button size="sm" onClick={handleAddEvent} className="w-full h-8">
          <Plus weight="bold" size={14} />
          <span className="ml-1 text-xs">Add Trigger</span>
        </Button>
      </div>

      <div>
        <h4 className="text-xs font-semibold mb-2">Active Triggers</h4>
        <ScrollArea className="h-48">
          <div className="space-y-2">
            {events.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6 border border-dashed rounded-md">
                No triggers configured
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="bg-card border p-2 rounded-md text-xs flex items-start justify-between gap-2 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="font-semibold text-primary">
                      {event.event.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </div>
                    <div className="text-muted-foreground mt-0.5">
                      → {event.action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </div>
                    {event.params && Object.keys(event.params).length > 0 && (
                      <div className="text-[10px] text-muted-foreground mt-1">
                        {JSON.stringify(event.params)}
                      </div>
                    )}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDeleteEvent(event.id)}
                    className="h-6 w-6 shrink-0"
                  >
                    <Trash weight="bold" size={12} />
                  </Button>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
