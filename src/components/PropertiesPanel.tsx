import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowUp, ArrowDown, Trash } from '@phosphor-icons/react'
import type { CanvasObject } from '@/lib/types'

interface PropertiesPanelProps {
  object: CanvasObject | null
  onUpdate: (updates: Partial<CanvasObject>) => void
  onDelete: () => void
  onZIndexChange: (direction: 'up' | 'down') => void
}

export default function PropertiesPanel({
  object,
  onUpdate,
  onDelete,
  onZIndexChange,
}: PropertiesPanelProps) {
  if (!object) {
    return (
      <div className="w-80 border-l bg-card p-4 flex items-center justify-center text-sm text-muted-foreground">
        Select an object to edit properties
      </div>
    )
  }

  return (
    <div className="w-80 border-l bg-card overflow-y-auto">
      <div className="p-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold">Object Properties</h3>
            {object.type === 'image' && object.isAnimatedGif && (
              <Badge variant="secondary" className="text-[10px]">Animated GIF</Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground mb-3">ID: {object.id}</div>
        </div>

        <Separator />

        <div className="space-y-3">
          <PropertyField
            label="X Position"
            value={object.x}
            onChange={(x) => onUpdate({ x })}
          />
          <PropertyField
            label="Y Position"
            value={object.y}
            onChange={(y) => onUpdate({ y })}
          />
          <PropertyField
            label="Width"
            value={object.width}
            onChange={(width) => onUpdate({ width })}
            min={1}
          />
          <PropertyField
            label="Height"
            value={object.height}
            onChange={(height) => onUpdate({ height })}
            min={1}
          />
        </div>

        <Separator />

        <div className="space-y-3">
          <PropertyField
            label="Rotation (Z)"
            value={object.rotation}
            onChange={(rotation) => onUpdate({ rotation })}
            min={0}
            max={360}
          />
          <PropertyField
            label="Rotation X (3D)"
            value={object.rotationX || 0}
            onChange={(rotationX) => onUpdate({ rotationX })}
            min={-180}
            max={180}
          />
          <PropertyField
            label="Rotation Y (3D)"
            value={object.rotationY || 0}
            onChange={(rotationY) => onUpdate({ rotationY })}
            min={-180}
            max={180}
          />

          <div className="space-y-2">
            <Label className="text-xs font-medium">Opacity</Label>
            <div className="flex items-center gap-3">
              <Slider
                value={[object.opacity * 100]}
                onValueChange={([value]) => onUpdate({ opacity: value / 100 })}
                min={0}
                max={100}
                step={1}
                className="flex-1"
              />
              <span className="text-xs font-mono w-10 text-right">
                {Math.round(object.opacity * 100)}%
              </span>
            </div>
          </div>

          <PropertyField
            label="Z-Index"
            value={object.zIndex}
            onChange={(zIndex) => onUpdate({ zIndex })}
            min={0}
          />
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium">Shadow</Label>
            <Switch
              checked={object.shadow?.enabled || false}
              onCheckedChange={(enabled) =>
                onUpdate({
                  shadow: {
                    enabled,
                    color: object.shadow?.color || '#000000',
                    blur: object.shadow?.blur || 10,
                    offsetX: object.shadow?.offsetX || 0,
                    offsetY: object.shadow?.offsetY || 5,
                  },
                })
              }
            />
          </div>
          {object.shadow?.enabled && (
            <>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Shadow Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={object.shadow.color}
                    onChange={(e) =>
                      onUpdate({
                        shadow: { ...object.shadow!, color: e.target.value },
                      })
                    }
                    className="w-12 h-8 p-1"
                  />
                  <Input
                    value={object.shadow.color}
                    onChange={(e) =>
                      onUpdate({
                        shadow: { ...object.shadow!, color: e.target.value },
                      })
                    }
                    className="text-xs flex-1 font-mono"
                  />
                </div>
              </div>
              <PropertyField
                label="Shadow Blur"
                value={object.shadow.blur}
                onChange={(blur) =>
                  onUpdate({ shadow: { ...object.shadow!, blur } })
                }
                min={0}
                max={50}
              />
              <PropertyField
                label="Shadow Offset X"
                value={object.shadow.offsetX}
                onChange={(offsetX) =>
                  onUpdate({ shadow: { ...object.shadow!, offsetX } })
                }
                min={-50}
                max={50}
              />
              <PropertyField
                label="Shadow Offset Y"
                value={object.shadow.offsetY}
                onChange={(offsetY) =>
                  onUpdate({ shadow: { ...object.shadow!, offsetY } })
                }
                min={-50}
                max={50}
              />
            </>
          )}
        </div>

        <Separator />

        {object.type === 'text' && (
          <>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Text Content</Label>
                <Input
                  value={object.text || ''}
                  onChange={(e) => onUpdate({ text: e.target.value })}
                  className="text-xs"
                />
              </div>
              <PropertyField
                label="Font Size"
                value={object.fontSize || 16}
                onChange={(fontSize) => onUpdate({ fontSize })}
                min={8}
                max={144}
              />
              <div className="space-y-2">
                <Label className="text-xs font-medium">Font Family</Label>
                <Select
                  value={object.fontFamily || 'Inter'}
                  onValueChange={(fontFamily) => onUpdate({ fontFamily })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Arial">Arial</SelectItem>
                    <SelectItem value="Helvetica">Helvetica</SelectItem>
                    <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                    <SelectItem value="Georgia">Georgia</SelectItem>
                    <SelectItem value="Courier New">Courier New</SelectItem>
                    <SelectItem value="Verdana">Verdana</SelectItem>
                    <SelectItem value="Fira Code">Fira Code</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Font Weight</Label>
                <Select
                  value={object.fontWeight || 'normal'}
                  onValueChange={(fontWeight) => onUpdate({ fontWeight })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="lighter">Light</SelectItem>
                    <SelectItem value="100">100 - Thin</SelectItem>
                    <SelectItem value="300">300 - Light</SelectItem>
                    <SelectItem value="400">400 - Normal</SelectItem>
                    <SelectItem value="500">500 - Medium</SelectItem>
                    <SelectItem value="600">600 - Semi Bold</SelectItem>
                    <SelectItem value="700">700 - Bold</SelectItem>
                    <SelectItem value="900">900 - Black</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Text Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={object.fill || '#000000'}
                    onChange={(e) => onUpdate({ fill: e.target.value })}
                    className="w-12 h-8 p-1"
                  />
                  <Input
                    value={object.fill || '#000000'}
                    onChange={(e) => onUpdate({ fill: e.target.value })}
                    className="text-xs flex-1 font-mono"
                  />
                </div>
              </div>
            </div>
            <Separator />
          </>
        )}

        {(object.type === 'rectangle' || object.type === 'circle') && (
          <>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Fill Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={object.fill || '#3b82f6'}
                    onChange={(e) => onUpdate({ fill: e.target.value })}
                    className="w-12 h-8 p-1"
                  />
                  <Input
                    value={object.fill || '#3b82f6'}
                    onChange={(e) => onUpdate({ fill: e.target.value })}
                    className="text-xs flex-1 font-mono"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Stroke Color</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={object.stroke || '#1e40af'}
                    onChange={(e) => onUpdate({ stroke: e.target.value })}
                    className="w-12 h-8 p-1"
                  />
                  <Input
                    value={object.stroke || '#1e40af'}
                    onChange={(e) => onUpdate({ stroke: e.target.value })}
                    className="text-xs flex-1 font-mono"
                  />
                </div>
              </div>
              <PropertyField
                label="Stroke Width"
                value={object.strokeWidth || 2}
                onChange={(strokeWidth) => onUpdate({ strokeWidth })}
                min={0}
                max={20}
              />
            </div>
            <Separator />
          </>
        )}

        <div className="space-y-2">
          <Label className="text-xs font-medium">Actions</Label>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onZIndexChange('up')}
              className="flex-1"
              title="Bring Forward"
            >
              <ArrowUp weight="bold" />
              <span className="ml-1 text-xs">Forward</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onZIndexChange('down')}
              className="flex-1"
              title="Send Backward"
            >
              <ArrowDown weight="bold" />
              <span className="ml-1 text-xs">Backward</span>
            </Button>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={onDelete}
            className="w-full"
          >
            <Trash weight="bold" />
            <span className="ml-2 text-xs">Delete Object</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

function PropertyField({
  label,
  value,
  onChange,
  min = 0,
  max,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium">{label}</Label>
      <Input
        type="number"
        value={value}
        onChange={(e) => {
          const val = parseFloat(e.target.value)
          if (!isNaN(val)) {
            const clamped = max !== undefined ? Math.min(val, max) : val
            onChange(Math.max(clamped, min))
          }
        }}
        min={min}
        max={max}
        className="text-xs"
      />
    </div>
  )
}
