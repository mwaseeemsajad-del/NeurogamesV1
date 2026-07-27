import type { ColorId } from '../types'
import { COLOR_BY_ID, DEADLINE_Y } from '../types'

interface Props {
  colorId: ColorId
}

/**
 * The line, tinted to the colour currently being hunted. A balloon of that
 * colour crossing it fades out on the way up — nothing is scored either way,
 * so this is a read-at-a-glance signal, not a rule. Keeping it in the target
 * colour means peripheral vision can track the target without looking down at
 * the bar.
 */
export function DeadlineLine({ colorId }: Props) {
  const c = COLOR_BY_ID[colorId]

  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: DEADLINE_Y, zIndex: 11, pointerEvents: 'none' }}>
      {/* soft haze so it reads as a zone, not a hard rule */}
      <div
        style={{
          position: 'absolute',
          left: 0, right: 0, top: '-14px',
          height: '28px',
          background: `linear-gradient(180deg, rgba(0,0,0,0) 0%, ${c.hex}22 50%, rgba(0,0,0,0) 100%)`,
          filter: 'blur(6px)',
          transition: 'background 420ms ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0, right: 0, top: 0,
          height: '1px',
          background: `linear-gradient(90deg, rgba(0,0,0,0) 0%, ${c.hex} 18%, ${c.hex} 82%, rgba(0,0,0,0) 100%)`,
          opacity: 0.62,
          filter: 'blur(1.2px)',
          transition: 'background 420ms ease',
        }}
      />
    </div>
  )
}
