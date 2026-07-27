import { motion } from 'framer-motion'
import type { ColorId } from '../types'
import { COLOR_BY_ID } from '../types'

interface Props {
  colorId: ColorId
  /** bumped on every switch — drives the countdown restart */
  switchIndex: number
  switchMs: number
  paused: boolean
}

/**
 * The bottom rail: which colour to pop right now, plus how long it lasts.
 * Sits low on purpose — balloons rise into the screen from here, so the eye
 * picks up the target colour on the same path the balloons travel.
 */
export function TargetBar({ colorId, switchIndex, switchMs, paused }: Props) {
  const c = COLOR_BY_ID[colorId]

  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '0 16px calc(16px + env(safe-area-inset-bottom, 0px))',
        pointerEvents: 'none',
      }}
    >
      {/* countdown to the next colour */}
      <div style={{ width: '100%', maxWidth: '420px', height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,0.09)', overflow: 'hidden', marginBottom: '12px' }}>
        <motion.div
          key={switchIndex}
          initial={{ width: '100%' }}
          animate={{ width: paused ? '100%' : '0%' }}
          transition={{ duration: paused ? 0 : switchMs / 1000, ease: 'linear' }}
          style={{ height: '100%', borderRadius: '99px', background: c.hex, boxShadow: `0 0 10px ${c.glow}` }}
        />
      </div>

      <motion.div
        key={`${colorId}-${switchIndex}`}
        initial={{ scale: 0.9, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        style={{
          display: 'flex', alignItems: 'center', gap: '14px',
          padding: '12px 22px 12px 14px',
          borderRadius: '99px',
          background: 'rgba(9,9,15,0.66)',
          border: `1px solid ${c.hex}55`,
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          boxShadow: `0 0 34px ${c.glow}, 0 8px 30px rgba(0,0,0,0.5)`,
        }}
      >
        <motion.div
          animate={{ scale: [1, 1.09, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: '38px', height: '38px', borderRadius: '50%',
            background: `radial-gradient(circle at 33% 28%, ${c.light}, ${c.hex} 55%, ${c.dark})`,
            border: '2px solid rgba(255,255,255,0.35)',
            boxShadow: `0 0 20px ${c.glow}`,
            flexShrink: 0,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
          <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>
            Pop only
          </span>
          <span style={{ fontSize: '19px', fontWeight: 900, fontFamily: 'var(--font-display)', color: c.light, lineHeight: 1.1, letterSpacing: '-0.01em' }}>
            {c.label}
          </span>
        </div>
      </motion.div>
    </div>
  )
}
