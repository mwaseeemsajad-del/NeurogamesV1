import { motion } from 'framer-motion'
import { Maximize, Minimize, Volume2, VolumeX } from 'lucide-react'
import type { GameScore } from '../types'
import { COMBO_THRESHOLD } from '../types'

interface Props {
  timeLeft: number
  duration: number
  score: GameScore
  soundOn: boolean
  fullscreen: boolean
  onToggleSound: () => void
  onToggleFullscreen: () => void
}

function fmt(seconds: number): string {
  const s = Math.max(0, seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Readouts sit on their own dark glass, not on a band across the top. A
 * player's uploaded video plays at full strength behind this, so the interface
 * has to carry its own contrast — but only under the pixels it actually
 * occupies, leaving the rest of the frame clear.
 */
const glass: React.CSSProperties = {
  background: 'rgba(9,9,15,0.62)',
  border: '1px solid rgba(255,255,255,0.12)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
}

export function GameHUD({ timeLeft, duration, score, soundOn, fullscreen, onToggleSound, onToggleFullscreen }: Props) {
  const low = timeLeft <= 10
  const comboHot = score.combo >= COMBO_THRESHOLD

  const button: React.CSSProperties = {
    ...glass,
    width: '32px', height: '32px', borderRadius: '9px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'rgba(255,255,255,0.75)', cursor: 'pointer',
  }

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', pointerEvents: 'none' }}>
      <div style={{ ...glass, borderRadius: '11px', padding: '6px 12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <span style={{ fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Time</span>
        <motion.span
          animate={low ? { scale: [1, 1.13, 1] } : { scale: 1 }}
          transition={low ? { duration: 1, repeat: Infinity } : { duration: 0.2 }}
          style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1.1, color: low ? '#F87171' : '#FAFAFA' }}
        >
          {fmt(timeLeft)}
        </motion.span>
      </div>

      <div style={{ ...glass, flex: 1, maxWidth: '300px', margin: '0 auto', borderRadius: '99px', padding: '5px 8px' }}>
        <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
          <motion.div
            animate={{ width: `${duration > 0 ? (timeLeft / duration) * 100 : 0}%` }}
            transition={{ duration: 0.9, ease: 'linear' }}
            style={{ height: '100%', borderRadius: '99px', background: low ? '#F87171' : 'linear-gradient(90deg, #0EA5E9, #38BDF8)' }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
        {comboHot && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ ...glass, display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 11px', borderRadius: '99px', borderColor: 'rgba(245,158,11,0.5)' }}
          >
            <span style={{ fontSize: '12px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FCD34D' }}>×{score.combo}</span>
          </motion.div>
        )}

        <div style={{ ...glass, borderRadius: '11px', padding: '6px 12px', display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-end' }}>
          <span style={{ fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Score</span>
          <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1.1, color: score.points >= 0 ? '#34D399' : '#F87171' }}>{score.points}</span>
        </div>

        <button onClick={onToggleSound} aria-label={soundOn ? 'Mute' : 'Unmute'} title="Sound" style={button}>
          {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
        </button>
        <button onClick={onToggleFullscreen} aria-label="Toggle fullscreen" title="Fullscreen" style={button}>
          {fullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
        </button>
      </div>
    </div>
  )
}
