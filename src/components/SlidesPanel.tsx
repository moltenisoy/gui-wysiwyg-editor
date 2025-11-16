import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card } from '@/components/ui/card'
import { Plus, Trash } from '@phosphor-icons/react'
import type { Slide } from '@/lib/types'

interface SlidesPanelProps {
  slides: Slide[]
  currentSlideId: string
  onSlideSelect: (id: string) => void
  onSlideAdd: () => void
  onSlideDelete: (id: string) => void
}

export default function SlidesPanel({
  slides,
  currentSlideId,
  onSlideSelect,
  onSlideAdd,
  onSlideDelete,
}: SlidesPanelProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b flex items-center justify-between">
        <h3 className="text-sm font-semibold">Slides</h3>
        <Button size="icon" variant="ghost" onClick={onSlideAdd} className="h-7 w-7">
          <Plus weight="bold" />
        </Button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {slides.map((slide, index) => (
            <Card
              key={slide.id}
              className={`p-3 cursor-pointer transition-colors ${
                slide.id === currentSlideId
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
              }`}
              onClick={() => onSlideSelect(slide.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium">{slide.name}</div>
                  <div className="text-xs opacity-70 mt-1">
                    {slide.objects.length} objects
                  </div>
                </div>
                {slides.length > 1 && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSlideDelete(slide.id)
                    }}
                    className="h-6 w-6 opacity-70 hover:opacity-100"
                  >
                    <Trash weight="bold" size={14} />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
