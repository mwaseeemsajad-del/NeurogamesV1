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

export function GameHUD({ timeLeft, duration, score, soundOn, fullscreen, onToggleSound, onToggleFullscreen }: Props) {
  const low = timeLeft <= 10
  const comboHot = score.combo >= COMBO_THRESHOLD

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Time</span>
        <motion.span
          animate={low ? { scale: [1, 1.13, 1] } : { scale: 1 }}
          transition={low ? { duration: 1, repeat: Infinity } : { duration: 0.2 }}
          style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: low ? '#F87171' : '#FAFAFA' }}
        >
          {fmt(timeLeft)}
        </motion.span>
      </div>

      <div style={{ flex: 1, maxWidth: '300px', margin: '0 auto' }}>
        <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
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
            style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', borderRadius: '99px', background: 'rgba(245,158,11,0.16)', border: '1px solid rgba(245,158,11,0.4)' }}
          >
            <span style={{ fontSize: '11px' }}>🔥</span>
            <span style={{ fontSize: '12px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FCD34D' }}>×{score.combo}</span>
          </motion.div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-end', marginRight: '4px' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Score</span>
          <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: score.points >= 0 ? '#34D399' : '#F87171' }}>{score.points}</span>
        </div>

        <button onClick={onToggleSound} aria-label={soundOn ? 'Mute' : 'Unmute'} title="Sound"
          style={{ width: '32px', height: '32px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
          {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
        </button>
        <button onClick={onToggleFullscreen} aria-label="Toggle fullscreen" title="Fullscreen"
          style={{ width: '32px', height: '32px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
          {fullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
        </button>
      </div>
    </div>
  )
}
