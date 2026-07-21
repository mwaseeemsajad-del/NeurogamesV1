import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'

interface Props {
  sequence: number[]
  difficulty: Difficulty
  round: number
  totalRounds: number
  videoUrl: string | null
  paused: boolean
  onDone: () => void
}

export function MemorizeScreen({ sequence, difficulty, round, totalRounds, videoUrl, paused, onDone }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const [timeLeft, setTimeLeft] = useState(cfg.memorizeTime)
  const [revealIndex, setRevealIndex] = useState(-1)
  const pausedRef = useRef(paused)

  useEffect(() => { pausedRef.current = paused }, [paused])

  useEffect(() => {
    let i = 0
    const delay = Math.min(350, (cfg.memorizeTime * 1000 * 0.55) / sequence.length)
    const iv = setInterval(() => {
      if (pausedRef.current) return
      setRevealIndex(i)
      i++
      if (i >= sequence.length) clearInterval(iv)
    }, delay)
    return () => clearInterval(iv)
  }, [sequence, cfg.memorizeTime])

  useEffect(() => {
    const iv = setInterval(() => {
      if (pausedRef.current) return
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(iv); onDone(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(iv)
  }, [onDone])

  const pct = timeLeft / cfg.memorizeTime
  const timerColor = pct > 0.5 ? '#34D399' : pct > 0.25 ? '#F59E0B' : '#F87171'

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '40px', padding: '24px', overflow: 'hidden', background: '#09090F' }}>
      {/* Video bg */}
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {/* Top bar */}
      <div style={{ position: 'absolute', top: '20px', left: '24px', right: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Round {round} / {totalRounds}</span>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <span style={{ fontSize: '22px', fontWeight: 900, fontFamily: 'var(--font-display)', color: timerColor, lineHeight: 1 }}>{timeLeft}s</span>
          <div style={{ width: '100px', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
            <motion.div style={{ height: '100%', background: timerColor, borderRadius: '99px' }} animate={{ width: `${pct * 100}%` }} transition={{ duration: 1, ease: 'linear' }} />
          </div>
        </div>
      </div>

      {/* Label */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          Memorise this sequence
        </motion.p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>{sequence.length} numbers · remember the order</p>
      </div>

      {/* Numbers */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', maxWidth: '640px', position: 'relative', zIndex: 10 }}>
        <AnimatePresence>
          {sequence.map((num, i) => (
            <motion.div
              key={`${i}-${num}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={i <= revealIndex ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              style={{ width: '64px', height: '64px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(129,140,248,0.22), rgba(167,139,250,0.12))', border: '1px solid rgba(129,140,248,0.35)', boxShadow: '0 0 16px rgba(129,140,248,0.15)', position: 'relative' }}
            >
              <span style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA' }}>{num}</span>
              <span style={{ position: 'absolute', top: '4px', left: '6px', fontSize: '9px', color: 'rgba(255,255,255,0.25)', fontWeight: 700 }}>{i + 1}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)', position: 'relative', zIndex: 10 }}>Numbers vanish when timer ends</p>
    </div>
  )
}
