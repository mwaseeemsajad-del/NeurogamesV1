import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, Flame } from 'lucide-react'
import type { Difficulty } from '../types'
import { CARD_EMOJIS, DIFFICULTY_CONFIGS, MAX_WRONG } from '../types'

interface Props {
  phase: 'showing' | 'recall'
  sequence: number[]
  difficulty: Difficulty
  round: number
  totalRounds: number
  wrongCount: number
  streak: number
  videoUrl: string | null
  paused: boolean
  onShowingDone: () => void
  onRoundComplete: (partialCorrect: number, correct: boolean) => void
}

export function PlayScreen({ phase, sequence, difficulty, round, totalRounds, wrongCount, streak, videoUrl, paused, onShowingDone, onRoundComplete }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const [litCell, setLitCell] = useState<number | null>(null)
  const [shownCount, setShownCount] = useState(0)
  const [clicked, setClicked] = useState<Record<number, number>>({})
  const [wrongCell, setWrongCell] = useState<number | null>(null)
  const pausedRef = useRef(paused)
  const resolvingRef = useRef(false)

  useEffect(() => { pausedRef.current = paused }, [paused])

  // Reset per-round state whenever a new sequence arrives (new round or restart)
  useEffect(() => {
    setLitCell(null)
    setShownCount(0)
    setClicked({})
    setWrongCell(null)
    resolvingRef.current = false
  }, [sequence])

  // Flash the sequence one card at a time — timer never advances while paused
  useEffect(() => {
    if (phase !== 'showing') return undefined
    let cancelled = false
    let timeoutId = 0
    let i = 0

    const schedule = (fn: () => void, ms: number) => {
      timeoutId = window.setTimeout(() => {
        if (cancelled) return
        if (pausedRef.current) { schedule(fn, 150); return }
        fn()
      }, ms)
    }

    const showNext = () => {
      if (i >= sequence.length) {
        setLitCell(null)
        onShowingDone()
        return
      }
      setLitCell(sequence[i])
      setShownCount(i + 1)
      schedule(() => {
        setLitCell(null)
        i += 1
        schedule(showNext, cfg.gapMs)
      }, cfg.showMs)
    }

    schedule(showNext, 600)
    return () => { cancelled = true; window.clearTimeout(timeoutId) }
  }, [phase, sequence, cfg.showMs, cfg.gapMs, onShowingDone])

  const clickedCount = Object.keys(clicked).length

  function handleCardClick(cell: number) {
    if (phase !== 'recall' || paused || resolvingRef.current) return
    if (clicked[cell] !== undefined) return
    if (sequence[clickedCount] === cell) {
      setClicked(prev => ({ ...prev, [cell]: clickedCount + 1 }))
      if (clickedCount + 1 === sequence.length) {
        resolvingRef.current = true
        window.setTimeout(() => onRoundComplete(sequence.length, true), 420)
      }
    } else {
      resolvingRef.current = true
      setWrongCell(cell)
      window.setTimeout(() => onRoundComplete(clickedCount, false), 650)
    }
  }

  const remaining = MAX_WRONG - wrongCount
  const errorColor = remaining === 1 ? '#F87171' : remaining === 2 ? '#F59E0B' : '#34D399'
  const showing = phase === 'showing'
  const progress = showing ? shownCount : clickedCount

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '32px', padding: '24px', overflow: 'hidden', background: '#09090F' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {streak > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', background: 'rgba(252,211,77,0.1)', border: '1px solid rgba(252,211,77,0.25)' }}>
              <Flame size={12} color="#FCD34D" />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#FCD34D' }}>{streak} streak</span>
            </div>
          )}
          <div aria-label={`${remaining} chance${remaining !== 1 ? 's' : ''} left`} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', background: `${errorColor}12`, border: `1px solid ${errorColor}30` }}>
            <AlertCircle size={12} color={errorColor} />
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: MAX_WRONG }).map((_, i) => (
                <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: i < wrongCount ? '#F87171' : 'rgba(255,255,255,0.15)', transition: 'background 0.15s' }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Phase label */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.p key={phase} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          {showing ? 'Watch carefully…' : 'Your turn — repeat the sequence'}
        </motion.p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          {showing ? `${sequence.length} cards will light up · remember the order` : `${clickedCount} / ${sequence.length} cards`}
        </p>
        {/* Sequence progress dots */}
        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', marginTop: '10px' }}>
          {sequence.map((_, i) => (
            <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: i < progress ? (showing ? '#818CF8' : '#34D399') : 'rgba(255,255,255,0.12)', transition: 'background 0.15s' }} />
          ))}
        </div>
      </div>

      {/* Card grid */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cfg.cols}, 1fr)`, gap: '10px', width: `min(92vw, ${cfg.cols * 92}px)`, position: 'relative', zIndex: 10 }}>
        {Array.from({ length: cfg.gridSize }).map((_, cell) => {
          const isLit = litCell === cell
          const order = clicked[cell]
          const isClicked = order !== undefined
          const isWrong = wrongCell === cell
          const interactive = phase === 'recall' && !paused && !isClicked && wrongCell === null && !resolvingRef.current
          const bg = isWrong
            ? 'rgba(248,113,113,0.18)'
            : isLit
              ? 'linear-gradient(135deg, rgba(129,140,248,0.35), rgba(167,139,250,0.22))'
              : isClicked
                ? 'rgba(52,211,153,0.12)'
                : 'rgba(255,255,255,0.04)'
          const border = isWrong ? 'rgba(248,113,113,0.55)' : isLit ? 'rgba(129,140,248,0.6)' : isClicked ? 'rgba(52,211,153,0.4)' : 'rgba(255,255,255,0.09)'
          const glow = isWrong ? '0 0 24px rgba(248,113,113,0.35)' : isLit ? '0 0 28px rgba(129,140,248,0.45)' : isClicked ? '0 0 14px rgba(52,211,153,0.2)' : 'none'
          return (
            <motion.button
              key={cell}
              onClick={() => handleCardClick(cell)}
              disabled={!interactive}
              aria-label={`Card ${cell + 1}`}
              whileHover={interactive ? { scale: 1.05 } : undefined}
              whileTap={interactive ? { scale: 0.92 } : undefined}
              animate={{ scale: isLit ? 1.07 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: '14px', background: bg, border: `1px solid ${border}`, boxShadow: glow, backdropFilter: 'blur(8px)', cursor: interactive ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s, border-color 0.15s, box-shadow 0.15s' }}
            >
              <span aria-hidden="true" style={{ fontSize: '26px', lineHeight: 1, opacity: isLit || isClicked || isWrong ? 1 : 0, transition: 'opacity 0.12s' }}>
                {CARD_EMOJIS[cell % CARD_EMOJIS.length]}
              </span>
              {isClicked && (
                <span style={{ position: 'absolute', top: '4px', left: '7px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#34D399' }}>{order}</span>
              )}
            </motion.button>
          )
        })}
      </div>

      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.18)', position: 'relative', zIndex: 10 }}>
        {showing ? 'Clicking is disabled while the sequence plays' : 'One wrong card fails the round'}
      </p>
    </div>
  )
}
