import { memo } from 'react'
import type { Balloon as BalloonData } from '../types'
import { COLOR_BY_ID } from '../types'

interface Props {
  balloon: BalloonData
  /** true while this balloon's colour is the one being hunted */
  isTarget: boolean
  /** dim non-target balloons so the target colour reads instantly */
  dimOthers: boolean
  registerRef: (id: number, el: HTMLDivElement | null) => void
  onPop: (id: number) => void
}

/**
 * One rising balloon. Position is written straight to `style.transform` by the
 * arena's animation loop — this component never re-renders per frame, so the
 * props here are only the things that actually change state (colour, target,
 * popped).
 */
function BalloonImpl({ balloon, isTarget, dimOthers, registerRef, onPop }: Props) {
  const c = COLOR_BY_ID[balloon.colorId]
  const { width, height, popped } = balloon
  const knot = Math.max(7, width * 0.13)

  return (
    <div
      ref={el => registerRef(balloon.id, el)}
      onPointerDown={e => { e.preventDefault(); onPop(balloon.id) }}
      role="button"
      tabIndex={-1}
      aria-label={`${c.label} balloon`}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height: height + knot + 26,
        // The loop owns transform; this is just the pre-first-frame placement.
        transform: `translate3d(${balloon.baseX - width / 2}px, ${balloon.y}px, 0)`,
        willChange: 'transform',
        cursor: popped ? 'default' : 'pointer',
        pointerEvents: popped ? 'none' : 'auto',
        touchAction: 'manipulation',
        zIndex: isTarget ? 12 : 10,
      }}
    >
      {/* string */}
      <svg
        width={width}
        height="26"
        viewBox={`0 0 ${width} 26`}
        style={{ position: 'absolute', left: 0, top: height + knot - 2, overflow: 'visible', opacity: popped ? 0 : 0.55, transition: 'opacity 120ms' }}
        aria-hidden="true"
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
        aria-hidden="true"
      />

      {/* body */}
      <div
        style={{
          position: 'absolute',
          inset: `0 0 auto 0`,
          width,
          height,
          borderRadius: '50% 50% 48% 52% / 42% 42% 58% 58%',
          background: `radial-gradient(circle at 33% 27%, ${c.light} 0%, ${c.hex} 46%, ${c.dark} 100%)`,
          boxShadow: isTarget
            ? `0 0 ${width * 0.55}px ${c.glow}, inset -${width * 0.1}px -${width * 0.12}px ${width * 0.28}px rgba(0,0,0,0.32)`
            : `0 6px 18px rgba(0,0,0,0.35), inset -${width * 0.1}px -${width * 0.12}px ${width * 0.28}px rgba(0,0,0,0.32)`,
          outline: isTarget ? '2px solid rgba(255,255,255,0.55)' : '1px solid rgba(255,255,255,0.14)',
          outlineOffset: isTarget ? '3px' : '0px',
          opacity: popped ? 0 : dimOthers && !isTarget ? 0.4 : 1,
          transform: popped ? 'scale(1.45)' : 'scale(1)',
          transition: 'opacity 200ms ease-out, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), outline-offset 160ms, box-shadow 160ms',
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
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

export const Balloon = memo(BalloonImpl)
