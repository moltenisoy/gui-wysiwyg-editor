import { useRef, useEffect, useState } from 'react'
import type { CanvasObject, Point, ToolType } from '@/lib/types'
import { isPointInObject, generateId, snapToGrid } from '@/lib/editor-utils'

interface CanvasProps {
  objects: CanvasObject[]
  selectedObjectId: string | null
  tool: ToolType
  isPreviewMode: boolean
  width: number
  height: number
  onObjectsChange: (objects: CanvasObject[]) => void
  onObjectSelect: (id: string | null) => void
  onObjectEvent: (objectId: string, eventType: string) => void
}

export default function Canvas({
  objects,
  selectedObjectId,
  tool,
  isPreviewMode,
  width,
  height,
  onObjectsChange,
  onObjectSelect,
  onObjectEvent,
}: CanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState<Point | null>(null)
  const [dragObjectStart, setDragObjectStart] = useState<Point | null>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawingObject, setDrawingObject] = useState<CanvasObject | null>(null)
  const [drawingPath, setDrawingPath] = useState<Point[]>([])

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (isPreviewMode) {
      const clickedObj = [...objects]
        .sort((a, b) => b.zIndex - a.zIndex)
        .find((obj) => obj.visible && isPointInObject({ x, y }, obj))

      if (clickedObj) {
        onObjectEvent(clickedObj.id, 'left_click')
      }
      return
    }

    if (tool === 'select') {
      const clickedObj = [...objects]
        .sort((a, b) => b.zIndex - a.zIndex)
        .find((obj) => isPointInObject({ x, y }, obj))

      if (clickedObj) {
        onObjectSelect(clickedObj.id)
        setIsDragging(true)
        setDragStart({ x, y })
        setDragObjectStart({ x: clickedObj.x, y: clickedObj.y })
      } else {
        onObjectSelect(null)
      }
    } else if (tool === 'pencil') {
      setIsDrawing(true)
      setDrawingPath([{ x, y }])
    } else {
      setIsDrawing(true)
      const newObj: CanvasObject = {
        id: generateId(),
        type: tool === 'rectangle' ? 'rectangle' : tool === 'circle' ? 'circle' : 'text',
        x: x,
        y: y,
        width: 0,
        height: 0,
        rotation: 0,
        opacity: 1,
        zIndex: objects.length,
        fill: tool === 'text' ? 'transparent' : '#3b82f6',
        stroke: '#1e40af',
        strokeWidth: 2,
        visible: true,
        events: [],
        ...(tool === 'text' && { text: 'Text', fontSize: 16, fontFamily: 'Inter' }),
      }
      setDrawingObject(newObj)
      setDragStart({ x, y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (isDragging && dragStart && dragObjectStart && selectedObjectId) {
      const dx = x - dragStart.x
      const dy = y - dragStart.y

      const updatedObjects = objects.map((obj) =>
        obj.id === selectedObjectId
          ? { ...obj, x: snapToGrid(dragObjectStart.x + dx), y: snapToGrid(dragObjectStart.y + dy) }
          : obj
      )
      onObjectsChange(updatedObjects)
    } else if (isDrawing && dragStart && drawingObject) {
      const width = Math.abs(x - dragStart.x)
      const height = Math.abs(y - dragStart.y)
      const newX = Math.min(x, dragStart.x)
      const newY = Math.min(y, dragStart.y)

      setDrawingObject({
        ...drawingObject,
        x: snapToGrid(newX),
        y: snapToGrid(newY),
        width: snapToGrid(width),
        height: snapToGrid(height),
      })
    } else if (isDrawing && tool === 'pencil') {
      setDrawingPath((prev) => [...prev, { x, y }])
    }

    if (!isPreviewMode) {
      const hoveredObj = [...objects]
        .sort((a, b) => b.zIndex - a.zIndex)
        .find((obj) => obj.visible && isPointInObject({ x, y }, obj))

      if (hoveredObj && hoveredObj.id !== selectedObjectId) {
        onObjectEvent(hoveredObj.id, 'hover_enter')
      }
    }
  }

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false)
      setDragStart(null)
      setDragObjectStart(null)
    } else if (isDrawing && drawingObject) {
      if (drawingObject.width > 5 && drawingObject.height > 5) {
        onObjectsChange([...objects, drawingObject])
        onObjectSelect(drawingObject.id)
      }
      setIsDrawing(false)
      setDrawingObject(null)
      setDragStart(null)
    } else if (isDrawing && tool === 'pencil' && drawingPath.length > 2) {
      const newPath: CanvasObject = {
        id: generateId(),
        type: 'path',
        x: Math.min(...drawingPath.map((p) => p.x)),
        y: Math.min(...drawingPath.map((p) => p.y)),
        width: Math.max(...drawingPath.map((p) => p.x)) - Math.min(...drawingPath.map((p) => p.x)),
        height: Math.max(...drawingPath.map((p) => p.y)) - Math.min(...drawingPath.map((p) => p.y)),
        rotation: 0,
        opacity: 1,
        zIndex: objects.length,
        stroke: '#1e40af',
        strokeWidth: 2,
        visible: true,
        events: [],
        path: drawingPath,
      }
      onObjectsChange([...objects, newPath])
      onObjectSelect(newPath.id)
      setIsDrawing(false)
      setDrawingPath([])
    }
  }

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!canvasRef.current || !isPreviewMode) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const clickedObj = [...objects]
      .sort((a, b) => b.zIndex - a.zIndex)
      .find((obj) => obj.visible && isPointInObject({ x, y }, obj))

    if (clickedObj) {
      onObjectEvent(clickedObj.id, 'double_left_click')
    }
  }

  return (
    <div className="flex-1 bg-muted/30 flex items-center justify-center overflow-hidden">
      <div
        ref={canvasRef}
        className="bg-white shadow-lg relative"
        style={{ width, height, cursor: tool === 'pencil' ? 'crosshair' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
      >
        {objects.map((obj) => (
          <CanvasObjectRenderer
            key={obj.id}
            object={obj}
            isSelected={obj.id === selectedObjectId && !isPreviewMode}
          />
        ))}
        {drawingObject && (
          <CanvasObjectRenderer object={drawingObject} isSelected={false} />
        )}
        {isDrawing && tool === 'pencil' && drawingPath.length > 0 && (
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
            <polyline
              points={drawingPath.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#1e40af"
              strokeWidth="2"
            />
          </svg>
        )}
      </div>
    </div>
  )
}

function CanvasObjectRenderer({
  object,
  isSelected,
}: {
  object: CanvasObject
  isSelected: boolean
}) {
  if (!object.visible) return null

  const style: React.CSSProperties = {
    position: 'absolute',
    left: object.x,
    top: object.y,
    width: object.width,
    height: object.height,
    opacity: object.opacity,
    transform: `rotate(${object.rotation}deg)`,
    zIndex: object.zIndex,
  }

  if (object.type === 'rectangle') {
    return (
      <div
        className={isSelected ? 'selected' : ''}
        style={{
          ...style,
          background: object.fill,
          border: object.stroke ? `${object.strokeWidth}px solid ${object.stroke}` : 'none',
          outline: isSelected ? '2px solid oklch(0.55 0.22 264)' : 'none',
          outlineOffset: '2px',
        }}
      />
    )
  }

  if (object.type === 'circle') {
    return (
      <div
        className={isSelected ? 'selected' : ''}
        style={{
          ...style,
          background: object.fill,
          border: object.stroke ? `${object.strokeWidth}px solid ${object.stroke}` : 'none',
          borderRadius: '50%',
          outline: isSelected ? '2px solid oklch(0.55 0.22 264)' : 'none',
          outlineOffset: '2px',
        }}
      />
    )
  }

  if (object.type === 'text') {
    return (
      <div
        className={isSelected ? 'selected' : ''}
        style={{
          ...style,
          color: object.fill || '#000',
          fontSize: object.fontSize,
          fontFamily: object.fontFamily,
          outline: isSelected ? '2px solid oklch(0.55 0.22 264)' : 'none',
          outlineOffset: '2px',
          whiteSpace: 'nowrap',
        }}
      >
        {object.text}
      </div>
    )
  }

  if (object.type === 'image' && object.imageUrl) {
    return (
      <img
        src={object.imageUrl}
        alt="canvas object"
        className={isSelected ? 'selected' : ''}
        style={{
          ...style,
          objectFit: 'cover',
          outline: isSelected ? '2px solid oklch(0.55 0.22 264)' : 'none',
          outlineOffset: '2px',
        }}
      />
    )
  }

  if (object.type === 'path' && object.path && object.path.length > 0) {
    const minX = Math.min(...object.path.map((p) => p.x))
    const minY = Math.min(...object.path.map((p) => p.y))

    return (
      <svg
        className={isSelected ? 'selected' : ''}
        style={{
          ...style,
          outline: isSelected ? '2px solid oklch(0.55 0.22 264)' : 'none',
          outlineOffset: '2px',
        }}
      >
        <polyline
          points={object.path.map((p) => `${p.x - minX},${p.y - minY}`).join(' ')}
          fill="none"
          stroke={object.stroke}
          strokeWidth={object.strokeWidth}
        />
      </svg>
    )
  }

  return null
}
