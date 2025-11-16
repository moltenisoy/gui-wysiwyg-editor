import { useEffect, useState } from 'react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
  Copy,
  Trash,
  ArrowUp,
  ArrowDown,
  ArrowFatUp,
  ArrowFatDown,
  Eye,
  EyeSlash,
} from '@phosphor-icons/react'
import type { CanvasObject } from '@/lib/types'

interface ObjectContextMenuProps {
  children: React.ReactNode
  object: CanvasObject
  onDelete: () => void
  onDuplicate: () => void
  onBringForward: () => void
  onSendBackward: () => void
  onBringToFront: () => void
  onSendToBack: () => void
  onToggleVisibility: () => void
}

export default function ObjectContextMenu({
  children,
  object,
  onDelete,
  onDuplicate,
  onBringForward,
  onSendBackward,
  onBringToFront,
  onSendToBack,
  onToggleVisibility,
}: ObjectContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={onDuplicate}>
          <Copy className="mr-2" />
          Duplicate
        </ContextMenuItem>
        <ContextMenuItem onClick={onToggleVisibility}>
          {object.visible ? <EyeSlash className="mr-2" /> : <Eye className="mr-2" />}
          {object.visible ? 'Hide' : 'Show'}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onBringToFront}>
          <ArrowFatUp className="mr-2" />
          Bring to Front
        </ContextMenuItem>
        <ContextMenuItem onClick={onBringForward}>
          <ArrowUp className="mr-2" />
          Bring Forward
        </ContextMenuItem>
        <ContextMenuItem onClick={onSendBackward}>
          <ArrowDown className="mr-2" />
          Send Backward
        </ContextMenuItem>
        <ContextMenuItem onClick={onSendToBack}>
          <ArrowFatDown className="mr-2" />
          Send to Back
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onDelete} className="text-destructive">
          <Trash className="mr-2" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
