import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Plus, Trash } from '@phosphor-icons/react'
import type { EventMapping, EventType, ActionType } from '@/lib/types'
import { generateId } from '@/lib/editor-utils'

interface EventsPanelProps {
  events: EventMapping[]
  onEventsChange: (events: EventMapping[]) => void
  slides: Array<{ id: string; name: string }>
}

export default function EventsPanel({ events, onEventsChange, slides }: EventsPanelProps) {
  const [selectedEvent, setSelectedEvent] = useState<EventType>('left_click')
  const [selectedAction, setSelectedAction] = useState<ActionType>('toggle_visibility')
  const [targetSlideId, setTargetSlideId] = useState<string>('')

  const handleAddEvent = () => {
    const newEvent: EventMapping = {
      id: generateId(),
      event: selectedEvent,
      action: selectedAction,
      params: selectedAction === 'goto_slide' ? { slide_id: targetSlideId } : {},
    }
    onEventsChange([...events, newEvent])
  }

  const handleDeleteEvent = (id: string) => {
    onEventsChange(events.filter((e) => e.id !== id))
  }

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-semibold mb-3">Add Event</h4>
        <div className="space-y-2">
          <div>
            <Label className="text-xs">Trigger</Label>
            <Select value={selectedEvent} onValueChange={(v) => setSelectedEvent(v as EventType)}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="left_click" className="text-xs">Left Click</SelectItem>
                <SelectItem value="double_left_click" className="text-xs">Double Click</SelectItem>
                <SelectItem value="right_click" className="text-xs">Right Click</SelectItem>
                <SelectItem value="hover_enter" className="text-xs">Hover Enter</SelectItem>
                <SelectItem value="hover_exit" className="text-xs">Hover Exit</SelectItem>
                <SelectItem value="press_and_hold" className="text-xs">Press & Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Action</Label>
            <Select value={selectedAction} onValueChange={(v) => setSelectedAction(v as ActionType)}>
              <SelectTrigger className="text-xs h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="toggle_visibility" className="text-xs">Toggle Visibility</SelectItem>
                <SelectItem value="play_animation" className="text-xs">Play Animation</SelectItem>
                <SelectItem value="goto_slide" className="text-xs">Go to Slide</SelectItem>
                <SelectItem value="call_callback" className="text-xs">Call Callback</SelectItem>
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

          <Button size="sm" onClick={handleAddEvent} className="w-full h-8">
            <Plus weight="bold" size={14} />
            <span className="ml-1 text-xs">Add Event</span>
          </Button>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold mb-2">Active Events</h4>
        <ScrollArea className="h-32">
          <div className="space-y-2">
            {events.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-4">
                No events configured
              </div>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="bg-muted p-2 rounded text-xs flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium">{event.event}</div>
                    <div className="text-muted-foreground">{event.action}</div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDeleteEvent(event.id)}
                    className="h-6 w-6"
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
