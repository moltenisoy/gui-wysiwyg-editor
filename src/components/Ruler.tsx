import { useMemo } from 'react'

interface RulerProps {
  orientation: 'horizontal' | 'vertical'
  length: number
  offset?: number
  zoom?: number
}

export default function Ruler({ orientation, length, offset = 0, zoom = 1 }: RulerProps) {
  const marks = useMemo(() => {
    const result: { position: number; size: 'large' | 'medium' | 'small'; label?: string }[] = []
    const step = 10
    const largeStep = 100
    const mediumStep = 50

    for (let i = 0; i <= length; i += step) {
      const position = (i - offset) * zoom
      
      if (position < 0 || position > length * zoom) continue

      if (i % largeStep === 0) {
        result.push({ position, size: 'large', label: i.toString() })
      } else if (i % mediumStep === 0) {
        result.push({ position, size: 'medium' })
      } else {
        result.push({ position, size: 'small' })
      }
    }

    return result
  }, [length, offset, zoom])

  if (orientation === 'horizontal') {
    return (
      <div className="relative w-full h-6 bg-muted border-b border-border text-[10px] text-muted-foreground overflow-hidden">
        {marks.map((mark, idx) => (
          <div
            key={idx}
            className="absolute top-0"
            style={{ left: `${mark.position}px` }}
          >
            <div
              className="bg-border"
              style={{
                width: '1px',
                height: mark.size === 'large' ? '16px' : mark.size === 'medium' ? '12px' : '8px',
              }}
            />
            {mark.label && (
              <div className="absolute top-[16px] left-0 transform -translate-x-1/2 whitespace-nowrap">
                {mark.label}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="relative w-6 h-full bg-muted border-r border-border text-[10px] text-muted-foreground overflow-hidden">
      {marks.map((mark, idx) => (
        <div
          key={idx}
          className="absolute left-0"
          style={{ top: `${mark.position}px` }}
        >
          <div
            className="bg-border"
            style={{
              height: '1px',
              width: mark.size === 'large' ? '16px' : mark.size === 'medium' ? '12px' : '8px',
            }}
          />
          {mark.label && (
            <div
              className="absolute left-[16px] top-0 transform -translate-y-1/2 whitespace-nowrap"
              style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg) translateX(-50%)' }}
            >
              {mark.label}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
