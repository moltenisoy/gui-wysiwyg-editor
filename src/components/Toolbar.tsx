import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Cursor,
  Square,
  Circle,
  TextT,
  Image as ImageIcon,
  PencilLine,
  Play,
  Pause,
  Eye,
  FloppyDisk,
  Export,
} from '@phosphor-icons/react'
import type { ToolType } from '@/lib/types'

interface ToolbarProps {
  tool: ToolType
  isPreviewMode: boolean
  isPlaying: boolean
  onToolChange: (tool: ToolType) => void
  onPreviewToggle: () => void
  onPlayToggle: () => void
  onSave: () => void
  onExport: () => void
}

export default function Toolbar({
  tool,
  isPreviewMode,
  isPlaying,
  onToolChange,
  onPreviewToggle,
  onPlayToggle,
  onSave,
  onExport,
}: ToolbarProps) {
  return (
    <div className="h-14 border-b bg-card flex items-center gap-1 px-2">
      <div className="flex gap-1">
        <ToolButton
          icon={<Cursor weight="bold" />}
          label="Select"
          isActive={tool === 'select'}
          onClick={() => onToolChange('select')}
        />
        <ToolButton
          icon={<Square weight="bold" />}
          label="Rectangle"
          isActive={tool === 'rectangle'}
          onClick={() => onToolChange('rectangle')}
        />
        <ToolButton
          icon={<Circle weight="bold" />}
          label="Circle"
          isActive={tool === 'circle'}
          onClick={() => onToolChange('circle')}
        />
        <ToolButton
          icon={<TextT weight="bold" />}
          label="Text"
          isActive={tool === 'text'}
          onClick={() => onToolChange('text')}
        />
        <ToolButton
          icon={<ImageIcon weight="bold" />}
          label="Image"
          isActive={tool === 'image'}
          onClick={() => onToolChange('image')}
        />
        <ToolButton
          icon={<PencilLine weight="bold" />}
          label="Pencil"
          isActive={tool === 'pencil'}
          onClick={() => onToolChange('pencil')}
        />
      </div>

      <Separator orientation="vertical" className="h-8 mx-2" />

      <div className="flex gap-1">
        <Button
          variant={isPlaying ? 'default' : 'ghost'}
          size="sm"
          onClick={onPlayToggle}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause weight="bold" /> : <Play weight="bold" />}
          <span className="ml-2 text-xs font-medium">{isPlaying ? 'Pause' : 'Play'}</span>
        </Button>

        <Button
          variant={isPreviewMode ? 'default' : 'ghost'}
          size="sm"
          onClick={onPreviewToggle}
          title="Toggle Preview"
        >
          <Eye weight="bold" />
          <span className="ml-2 text-xs font-medium">Preview</span>
        </Button>
      </div>

      <div className="ml-auto flex gap-2">
        <Button variant="outline" size="sm" onClick={onSave} title="Save Project">
          <FloppyDisk weight="bold" />
          <span className="ml-2 text-xs font-medium">Save</span>
        </Button>

        <Button variant="default" size="sm" onClick={onExport} title="Export Interface">
          <Export weight="bold" />
          <span className="ml-2 text-xs font-medium">Export</span>
        </Button>
      </div>
    </div>
  )
}

function ToolButton({
  icon,
  label,
  isActive,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  isActive: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant={isActive ? 'default' : 'ghost'}
      size="icon"
      onClick={onClick}
      title={label}
      className="h-10 w-10"
    >
      {icon}
    </Button>
  )
}
