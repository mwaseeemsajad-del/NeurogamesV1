import { memo } from 'react'
import type { Balloon as MarkData } from '../types'
import { COLOR_BY_ID, FADE_MS, SHAPE_BY_ID } from '../types'
import { ShapeGlyph } from './ShapeGlyph'

interface Props {
  mark: MarkData
  registerRef: (id: number, el: HTMLDivElement | null) => void
  onPop: (id: number) => void
}

/**
 * One rising mark. Position is written straight to `style.transform` by the
 * arena's animation loop, so this never re-renders per frame — only when the
 * mark is claimed or starts fading.
 *
 * Nothing here flags a mark as the wanted one. Reading colour, shape, finish
 * and fill at speed is the exercise.
 */
function ShapeMarkImpl({ mark, registerRef, onPop }: Props) {
  const color = COLOR_BY_ID[mark.colorId]
  const shape = SHAPE_BY_ID[mark.shapeId]
  const { width, popped, state } = mark
  const isFading = state === 'fading'
  const clickable = !popped && !isFading

  return (
    <div
      ref={el => registerRef(mark.id, el)}
      onPointerDown={e => { e.preventDefault(); onPop(mark.id) }}
      data-mark-color={mark.colorId}
      data-mark-shape={mark.shapeId}
      data-mark-finish={mark.finish}
      data-mark-state={state}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height: width,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translate3d(${mark.baseX - width / 2}px, ${mark.y}px, 0)`,
        willChange: 'transform',
        cursor: clickable ? 'pointer' : 'default',
        pointerEvents: clickable ? 'auto' : 'none',
        touchAction: 'manipulation',
        // keeps drifting up while it goes see-through, so a miss reads as
        // "it slipped past" rather than "it blinked out"
        opacity: popped || !isFading ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease-out`,
      }}
    >
      <div
        style={{
          transform: popped ? 'scale(1.45)' : 'scale(1)',
          opacity: popped ? 0 : 1,
          transition: 'opacity 200ms ease-out, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <ShapeGlyph
          shape={shape}
          color={color}
          size={width}
          finish={mark.finish}
          gradientId={`mk${mark.id}`}
        />
      </div>
    </div>
  )
}

export const ShapeMark = memo(ShapeMarkImpl)
