import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import {
  SquaresFour,
  Circle,
  TextT,
  Image as ImageIcon,
  Eye,
  EyeSlash,
} from '@phosphor-icons/react'
import type { CanvasObject } from '@/lib/types'
import { cn } from '@/lib/utils'

interface LayersPanelProps {
  objects: CanvasObject[]
  selectedObjectId: string | null
  onObjectSelect: (id: string) => void
  onToggleVisibility: (id: string) => void
}

export default function LayersPanel({
  objects,
  selectedObjectId,
  onObjectSelect,
  onToggleVisibility,
}: LayersPanelProps) {
  const sortedObjects = [...objects].sort((a, b) => b.zIndex - a.zIndex)

  const getObjectIcon = (type: string) => {
    switch (type) {
      case 'rectangle':
        return <SquaresFour size={16} />
      case 'circle':
        return <Circle size={16} />
      case 'text':
        return <TextT size={16} />
      case 'image':
        return <ImageIcon size={16} />
      default:
        return <SquaresFour size={16} />
    }
  }

  const getObjectLabel = (obj: CanvasObject) => {
    if (obj.type === 'text' && obj.text) {
      return obj.text.substring(0, 20) + (obj.text.length > 20 ? '...' : '')
    }
    return `${obj.type.charAt(0).toUpperCase() + obj.type.slice(1)}`
  }

  return (
    <div className="w-64 h-full border-l bg-card flex flex-col">
      <div className="p-3 border-b">
        <h3 className="font-semibold text-sm">Layers</h3>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedObjects.length === 0 ? (
            <div className="text-center text-muted-foreground text-xs py-8">
              No objects yet
            </div>
          ) : (
            sortedObjects.map((obj) => (
              <div
                key={obj.id}
                className={cn(
                  'flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-accent/50 transition-colors',
                  selectedObjectId === obj.id && 'bg-accent'
                )}
                onClick={() => onObjectSelect(obj.id)}
              >
                <div className="text-muted-foreground">{getObjectIcon(obj.type)}</div>
                <span className="flex-1 text-sm truncate">{getObjectLabel(obj)}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">{obj.zIndex}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleVisibility(obj.id)
                    }}
                  >
                    {obj.visible ? (
                      <Eye size={14} />
                    ) : (
                      <EyeSlash size={14} className="text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
