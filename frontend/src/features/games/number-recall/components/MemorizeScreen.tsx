import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play } from 'lucide-react'
import type { GameConfig } from '../types'
import { GROUP_SIZE } from '../types'

interface Props {
  sequence: number[]
  config: GameConfig
  videoUrl: string | null
  paused: boolean
  onDone: () => void
}

export function MemorizeScreen({ sequence, config, videoUrl, paused, onDone }: Props) {
  const [started, setStarted] = useState(false)
  const [groupIndex, setGroupIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(config.memorizeTime)
  const pausedRef = useRef(paused)

  useEffect(() => { pausedRef.current = paused }, [paused])

  const groups = useMemo(() => {
    const out: number[][] = []
    for (let i = 0; i < sequence.length; i += GROUP_SIZE) out.push(sequence.slice(i, i + GROUP_SIZE))
    return out
  }, [sequence])

  const isLastGroup = groupIndex >= groups.length - 1
  const currentGroup = groups[groupIndex] ?? []

  // countdown — pure decrement, no side effects inside the updater
  useEffect(() => {
    if (!started) return
    setTimeLeft(config.memorizeTime)
    const iv = setInterval(() => {
      if (pausedRef.current) return
      setTimeLeft(t => Math.max(0, t - 1))
    }, 1000)
    return () => clearInterval(iv)
  }, [started, groupIndex, config.memorizeTime])

  // group transition when the countdown hits zero
  useEffect(() => {
    if (!started || timeLeft > 0) return
    if (groupIndex >= groups.length - 1) onDone()
    else setGroupIndex(g => g + 1)
  }, [timeLeft, started, groupIndex, groups.length, onDone])

  const pct = timeLeft / config.memorizeTime
  const timerColor = pct > 0.5 ? '#34D399' : pct > 0.25 ? '#F59E0B' : '#F87171'

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '36px', padding: '24px', overflow: 'hidden', background: '#09090F' }}>
      {/* Video bg */}
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {!started ? (
        /* ── Ready state — timer waits for the player ── */
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', textAlign: 'center', position: 'relative', zIndex: 10, maxWidth: '420px' }}>
          <div style={{ fontSize: '48px' }}>🧠</div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '8px' }}>
              Ready to memorise?
            </h2>
            <p style={{ fontSize: '13px', lineHeight: 1.7, color: 'rgba(255,255,255,0.4)' }}>
              {sequence.length} numbers will appear {GROUP_SIZE} at a time.<br />
              Each group stays for <span style={{ color: '#67E8F9', fontWeight: 700 }}>{config.memorizeTime} seconds</span>. Remember the order.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {groups.map((_, i) => (
              <div key={i} style={{ padding: '6px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>
                Group {i + 1}
              </div>
            ))}
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }} onClick={() => setStarted(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '15px 44px', borderRadius: '14px', fontSize: '15px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #059669, #34D399)', boxShadow: '0 0 28px rgba(52,211,153,0.35)', border: 'none', cursor: 'pointer' }}>
            <Play size={17} /> Start Timer
          </motion.button>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>Timer only runs after you press start</p>
        </motion.div>
      ) : (
        <>
          {/* Top bar */}
          <div style={{ position: 'absolute', top: '20px', left: '24px', right: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Group {groupIndex + 1} / {groups.length}</span>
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
              Memorise these numbers
            </motion.p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
              positions {groupIndex * GROUP_SIZE + 1}–{groupIndex * GROUP_SIZE + currentGroup.length} of {sequence.length}
            </p>
          </div>

          {/* Current group */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
            <AnimatePresence mode="popLayout">
              {currentGroup.map((num, i) => (
                <motion.div
                  key={`${groupIndex}-${i}`}
                  initial={{ scale: 0.5, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.5, opacity: 0, y: -12 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25, delay: i * 0.08 }}
                  style={{ width: '92px', height: '92px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, rgba(52,211,153,0.22), rgba(103,232,249,0.12))', border: '1px solid rgba(52,211,153,0.35)', boxShadow: '0 0 20px rgba(52,211,153,0.15)', position: 'relative' }}
                >
                  <span style={{ fontSize: '32px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA' }}>{num}</span>
                  <span style={{ position: 'absolute', top: '6px', left: '9px', fontSize: '10px', color: 'rgba(255,255,255,0.3)', fontWeight: 700 }}>{groupIndex * GROUP_SIZE + i + 1}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Group progress dots */}
          <div style={{ display: 'flex', gap: '6px', position: 'relative', zIndex: 10 }}>
            {groups.map((_, i) => (
              <div key={i} style={{ width: '7px', height: '7px', borderRadius: '50%', background: i < groupIndex ? '#34D399' : i === groupIndex ? '#67E8F9' : 'rgba(255,255,255,0.12)', transition: 'background 0.2s' }} />
            ))}
          </div>

          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)', position: 'relative', zIndex: 10 }}>
            {isLastGroup ? 'Recall starts when timer ends' : 'Next group appears when timer ends'}
          </p>
        </>
      )}
    </div>
  )
}
