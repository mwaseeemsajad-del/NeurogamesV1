import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { GameConfig } from '../types'
import { COLOR_BY_ID } from '../types'

interface Props {
  sequence: string[]
  config: GameConfig
  round: number
  totalRounds: number
  paused: boolean
  onColorShown?: (colorId: string) => void
  onDone: () => void
}

/**
 * Plays the sequence: intro flash → colors one at a time
 * (displayMs on, intervalMs gap) → onDone.
 * Pausing freezes the schedule; resume replays the current step in full.
 */
export function ShowScreen({ sequence, config, round, totalRounds, paused, onColorShown, onDone }: Props) {
  /** -1 intro · 0..n-1 color index */
  const [step, setStep] = useState(-1)
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const onShownRef = useRef(onColorShown)
  onShownRef.current = onColorShown

  useEffect(() => {
    if (paused) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }

    if (step === -1) {
      timerRef.current = setTimeout(() => { setStep(0); setVisible(true) }, 1000)
      return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }

    if (step >= sequence.length) {
      timerRef.current = setTimeout(() => onDoneRef.current(), 250)
      return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }

    if (visible) {
      onShownRef.current?.(sequence[step])
      timerRef.current = setTimeout(() => setVisible(false), config.displayMs)
    } else {
      timerRef.current = setTimeout(() => {
        setStep(s => s + 1)
        setVisible(true)
      }, config.intervalMs)
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, visible, paused])

  const color = step >= 0 && step < sequence.length ? COLOR_BY_ID[sequence[step]] : null

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '36px', zIndex: 10 }}>
      <AnimatePresence mode="wait">
        {step === -1 ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            style={{ textAlign: 'center' }}
          >
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '8px' }}>
              Round {round} / {totalRounds}
            </p>
            <p style={{ fontSize: '26px', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
              Watch the sequence
            </p>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', marginTop: '6px' }}>{sequence.length} colors</p>
          </motion.div>
        ) : (
          <motion.div key="swatch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px' }}>
            {/* Swatch stage — fixed size so the eye never travels */}
            <div style={{ width: 'min(46vmin, 300px)', height: 'min(46vmin, 300px)', position: 'relative' }}>
              <AnimatePresence>
                {color && visible && (
                  <motion.div
                    key={`${step}-${color.id}`}
                    initial={{ opacity: 0, scale: 0.82 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.06 }}
                    transition={{ duration: Math.min(0.14, config.displayMs / 2000) }}
                    style={{
                      position: 'absolute', inset: 0, borderRadius: '28px',
                      background: color.hex,
                      boxShadow: `0 0 80px ${color.glow}, 0 0 24px ${color.glow}`,
                      border: '2px solid rgba(255,255,255,0.25)',
                    }}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Progress dots */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '70vw' }}>
              {sequence.map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: '9px', height: '9px', borderRadius: '50%',
                    background: i < step || (i === step && visible) ? '#E879F9' : 'rgba(255,255,255,0.12)',
                    boxShadow: i === step && visible ? '0 0 8px rgba(232,121,249,0.6)' : 'none',
                    transition: 'background 0.15s',
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
