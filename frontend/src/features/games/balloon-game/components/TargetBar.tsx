import { motion } from 'framer-motion'
import type { Target } from '../types'
import { COLOR_BY_ID, SHAPE_BY_ID } from '../types'
import type { BalloonLanguagePack } from '../voiceLanguages'
import { finishName, localiseTarget } from '../naming'
import { ShapeGlyph } from './ShapeGlyph'

interface Props {
  target: Target
  /** the language the figure is named in — English unless voice is on */
  pack: BalloonLanguagePack
  /** bumped on every switch — drives the countdown restart */
  switchIndex: number
  switchMs: number
  paused: boolean
}

const SWATCH = 62

/**
 * The bottom rail: everything that has to line up before a mark counts, plus
 * how long this pairing lasts.
 *
 * The headline is the plain name — "Blue Nonagon" — and the attributes the
 * current tier has switched on ride above it as chips. On Easy there are no
 * chips at all; by Expert there are two, and both must match as strictly as the
 * colour does.
 */
export function TargetBar({ target, pack, switchIndex, switchMs, paused }: Props) {
  const color = COLOR_BY_ID[target.colorId]
  const shape = SHAPE_BY_ID[target.shapeId]

  const finish = finishName(pack, target.finish)
  const name = localiseTarget(pack, target)

  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '0 16px calc(18px + env(safe-area-inset-bottom, 0px))',
        pointerEvents: 'none',
      }}
    >
      <div style={{ width: '100%', maxWidth: '480px', height: '5px', borderRadius: '99px', background: 'rgba(9,9,15,0.6)', overflow: 'hidden', marginBottom: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <motion.div
          key={switchIndex}
          initial={{ width: '100%' }}
          animate={{ width: paused ? '100%' : '0%' }}
          transition={{ duration: paused ? 0 : switchMs / 1000, ease: 'linear' }}
          style={{ height: '100%', borderRadius: '99px', background: color.hex, boxShadow: `0 0 12px ${color.glow}` }}
        />
      </div>

      <motion.div
        key={`${target.colorId}-${target.shapeId}-${target.finish}-${switchIndex}`}
        initial={{ scale: 0.9, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        style={{
          display: 'flex', alignItems: 'center', gap: '20px',
          padding: '14px 32px 14px 18px',
          borderRadius: '22px',
          background: 'rgba(9,9,15,0.82)',
          border: `1px solid ${color.hex}66`,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: `0 0 46px ${color.glow}, 0 10px 34px rgba(0,0,0,0.6)`,
        }}
      >
        <motion.div
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ width: SWATCH, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          <ShapeGlyph
            shape={shape}
            color={color}
            size={SWATCH}
            finish={target.finish}
            gradientId="target-swatch"
          />
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <span style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>
            Tap only
          </span>

          <div style={{ display: 'flex', gap: '6px' }}>
            <span
              dir={name.rtl ? 'rtl' : 'ltr'}
              style={{
                fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase',
                padding: '3px 9px', borderRadius: '6px',
                color: color.light, background: `${color.hex}26`, border: `1px solid ${color.hex}59`,
              }}
            >
              {finish.text}
            </span>
          </div>

          {/* the phrase the player has to see — and, with voice on, say */}
          <span
            dir={name.rtl ? 'rtl' : 'ltr'}
            style={{ fontSize: '30px', fontWeight: 900, fontFamily: 'var(--font-display)', color: color.light, lineHeight: 1.05, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}
          >
            {name.text}
          </span>

          {/* English stays underneath so the figure is never ambiguous */}
          {name.translated && (
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap' }}>
              {name.english}
            </span>
          )}

          <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.45)' }}>
            {shape.sides > 0 ? `${shape.sides} sides` : 'no corners'} · shape, colour and finish must all match
          </span>
        </div>
      </motion.div>
    </div>
  )
}
