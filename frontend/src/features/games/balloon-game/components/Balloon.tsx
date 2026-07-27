import { memo } from 'react'
import type { Balloon as BalloonData } from '../types'
import { COLOR_BY_ID, FADE_MS } from '../types'

interface Props {
  balloon: BalloonData
  registerRef: (id: number, el: HTMLDivElement | null) => void
  onPop: (id: number) => void
}

/**
 * One balloon. Position is written straight to `style.transform` by the arena's
 * animation loop, so this component does not re-render per frame — only when
 * the balloon changes state or pops.
 *
 * Deliberately no marker for "this is the target colour": telling the colours
 * apart at speed is the whole exercise.
 */
function BalloonImpl({ balloon, registerRef, onPop }: Props) {
  const c = COLOR_BY_ID[balloon.colorId]
  const { width, height, popped, state } = balloon
  const knot = Math.max(7, width * 0.13)

  // crossed the line while it was the wanted colour — it is on its way out
  const isFading = state === 'fading'
  const clickable = !popped && !isFading

  return (
    <div
      ref={el => registerRef(balloon.id, el)}
      onPointerDown={e => { e.preventDefault(); onPop(balloon.id) }}
      data-balloon-color={balloon.colorId}
      data-balloon-state={state}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height: height + knot + 26,
        // The loop owns transform; this is only the pre-first-frame placement.
        transform: `translate3d(${balloon.baseX - width / 2}px, ${balloon.y}px, 0)`,
        willChange: 'transform',
        cursor: clickable ? 'pointer' : 'default',
        pointerEvents: clickable ? 'auto' : 'none',
        touchAction: 'manipulation',
        // it keeps drifting up while it goes see-through, so the miss reads as
        // "it slipped past" rather than "it blinked out"
        opacity: popped || !isFading ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease-out`,
      }}
    >
      {/* string */}
      <svg
        width={width}
        height="26"
        viewBox={`0 0 ${width} 26`}
        style={{ position: 'absolute', left: 0, top: height + knot - 2, overflow: 'visible', opacity: popped ? 0 : 0.55, transition: 'opacity 120ms' }}
      >
        <path
          d={`M ${width / 2} 0 C ${width / 2 - 9} 8, ${width / 2 + 9} 16, ${width / 2 - 3} 26`}
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>

      {/* knot */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: height - 2,
          width: 0,
          height: 0,
          transform: 'translateX(-50%)',
          borderLeft: `${knot / 2}px solid transparent`,
          borderRight: `${knot / 2}px solid transparent`,
          borderTop: `${knot}px solid ${c.dark}`,
          opacity: popped ? 0 : 1,
          transition: 'opacity 120ms',
        }}
      />

      {/* body */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          borderRadius: '50% 50% 48% 52% / 42% 42% 58% 58%',
          background: `radial-gradient(circle at 33% 27%, ${c.light} 0%, ${c.hex} 46%, ${c.dark} 100%)`,
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: `0 6px 18px rgba(0,0,0,0.35), 0 0 ${width * 0.3}px ${c.glow}, inset -${width * 0.1}px -${width * 0.12}px ${width * 0.28}px rgba(0,0,0,0.32)`,
          opacity: popped ? 0 : 1,
          transform: popped ? 'scale(1.45)' : 'scale(1)',
          transition: 'opacity 200ms ease-out, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* specular highlight */}
        <div
          style={{
            position: 'absolute',
            left: '20%',
            top: '14%',
            width: '26%',
            height: '20%',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.62)',
            filter: 'blur(3px)',
          }}
        />
      </div>
    </div>
  )
}

export const Balloon = memo(BalloonImpl)
