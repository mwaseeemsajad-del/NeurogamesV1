import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Shuffle, Eraser, CornerDownLeft, Clock, Lightbulb, AlertCircle } from 'lucide-react'
import type { FoundWord, Puzzle } from '../types'
import { wordPoints, MAX_FAILED_ATTEMPTS, HINT_UNLOCK_FAILS } from '../types'

interface Tile {
  id: number      // index into puzzle.letters — stable identity
  letter: string
}

type Feedback = 'idle' | 'valid' | 'invalid'

interface Props {
  puzzle: Puzzle
  roundTime: number
  minWordLength: number
  round: number
  totalRounds: number
  totalAvailable: number
  videoUrl: string | null
  paused: boolean
  failCount: number          // wrong submissions across the whole game
  onFail: () => void
  onRoundEnd: (found: FoundWord[]) => void
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function PlayScreen({ puzzle, roundTime, minWordLength, round, totalRounds, totalAvailable, videoUrl, paused, failCount, onFail, onRoundEnd }: Props) {
  const [tiles, setTiles] = useState<Tile[]>(() =>
    shuffleArray(puzzle.letters.split('').map((letter, id) => ({ id, letter })))
  )
  const [selected, setSelected] = useState<number[]>([])   // tile ids, in typed order
  const [found, setFound] = useState<FoundWord[]>([])
  const [feedback, setFeedback] = useState<Feedback>('idle')
  const [timeLeft, setTimeLeft] = useState(roundTime)

  const foundRef = useRef<FoundWord[]>([])
  const endedRef = useRef(false)
  const flashTimer = useRef<number | null>(null)
  const submitRef = useRef<() => void>(() => {})

  const wordSet = useMemo(() => new Set(puzzle.words), [puzzle.words])
  const currentWord = selected.map(id => puzzle.letters[id]).join('')

  const flash = useCallback((kind: 'valid' | 'invalid') => {
    setFeedback(kind)
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => {
      setFeedback('idle')
      if (kind === 'invalid') setSelected([])
      flashTimer.current = null
    }, 420)
  }, [])

  useEffect(() => () => {
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current)
  }, [])

  function handleSubmit() {
    if (selected.length === 0) return
    const word = selected.map(id => puzzle.letters[id]).join('')
    const isValid = word.length >= minWordLength && wordSet.has(word) && !found.some(f => f.word === word)
    if (!isValid) {
      flash('invalid')
      onFail()
      return
    }
    const entry: FoundWord = { word, points: wordPoints(word) }
    setFound(prev => {
      const next = [...prev, entry]
      foundRef.current = next
      return next
    })
    setSelected([])
    flash('valid')
  }
  submitRef.current = handleSubmit

  // Keyboard input — consumes a matching unused tile per keystroke
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (paused || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Enter') {
        e.preventDefault()
        submitRef.current()
        return
      }
      if (e.key === 'Backspace') {
        e.preventDefault()
        setSelected(prev => prev.slice(0, -1))
        return
      }
      const k = e.key.toLowerCase()
      if (k.length === 1 && k >= 'a' && k <= 'z') {
        setSelected(prev => {
          for (let id = 0; id < puzzle.letters.length; id++) {
            if (puzzle.letters[id] === k && !prev.includes(id)) return [...prev, id]
          }
          return prev   // no unused tile for this letter — ignore
        })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [paused, puzzle.letters])

  // Countdown — frozen while paused
  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000)
    return () => window.clearInterval(t)
  }, [paused])

  // Round ends at 0s — or when the game-wide attempt limit is hit
  useEffect(() => {
    if ((timeLeft <= 0 || failCount >= MAX_FAILED_ATTEMPTS) && !endedRef.current) {
      endedRef.current = true
      onRoundEnd(foundRef.current)
    }
  }, [timeLeft, failCount, onRoundEnd])

  // Hints — unlock after HINT_UNLOCK_FAILS wrong tries; reveal one more letter
  // per extra fail, but never the whole word
  const hints = useMemo(() => {
    if (failCount < HINT_UNLOCK_FAILS) return []
    const revealCount = failCount - HINT_UNLOCK_FAILS + 1   // 2 fails → 1 letter, 3 → 2, 4 → 3
    return puzzle.words
      .filter(w => w.length >= minWordLength && !found.some(f => f.word === w))
      .sort((a, b) => b.length - a.length || a.localeCompare(b))
      .slice(0, 3)
      .map(w => {
        const reveal = Math.min(revealCount, Math.max(1, w.length - 2))
        return { key: w, shown: w.slice(0, reveal), hidden: w.length - reveal }
      })
  }, [failCount, found, puzzle.words, minWordLength])

  const attemptsLeft = Math.max(0, MAX_FAILED_ATTEMPTS - failCount)
  const attemptsColor = attemptsLeft > 2 ? '#34D399' : attemptsLeft > 1 ? '#F59E0B' : '#F87171'

  const pct = Math.max(0, timeLeft / roundTime)
  const timerColor = pct > 0.5 ? '#34D399' : pct > 0.25 ? '#F59E0B' : '#F87171'

  const inputStyles: Record<Feedback, { background: string; border: string; boxShadow: string }> = {
    idle:    { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', boxShadow: 'none' },
    valid:   { background: 'rgba(52,211,153,0.10)',  border: '1px solid rgba(52,211,153,0.45)',  boxShadow: '0 0 24px rgba(5,150,105,0.3)' },
    invalid: { background: 'rgba(248,113,113,0.10)', border: '1px solid rgba(248,113,113,0.45)', boxShadow: '0 0 24px rgba(248,113,113,0.2)' },
  }

  return (
    <div style={{ position: 'relative', width: '100vw', minHeight: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px', padding: '72px 24px 32px', overflow: 'hidden', background: '#09090F' }}>
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {/* Top bar */}
      <div style={{ position: 'absolute', top: '20px', left: '24px', right: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Round {round} / {totalRounds}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', background: `${attemptsColor}12`, border: `1px solid ${attemptsColor}30` }}
          title={`${MAX_FAILED_ATTEMPTS} wrong submissions end the game`}>
          <AlertCircle size={12} color={attemptsColor} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: attemptsColor, fontVariantNumeric: 'tabular-nums' }}>
            {attemptsLeft} attempt{attemptsLeft !== 1 ? 's' : ''} left
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', background: `${timerColor}12`, border: `1px solid ${timerColor}30` }}>
          <Clock size={12} color={timerColor} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: timerColor, fontVariantNumeric: 'tabular-nums' }}>{timeLeft}s</span>
        </div>
      </div>

      {/* Timer bar */}
      <div style={{ width: '100%', maxWidth: '560px', height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden', position: 'relative', zIndex: 10 }}>
        <div style={{ width: `${pct * 100}%`, height: '100%', borderRadius: '99px', background: timerColor, boxShadow: `0 0 8px ${timerColor}70`, transition: 'width 1s linear, background 0.3s' }} />
      </div>

      {/* Prompt */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          Weave your words
        </motion.p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>{minWordLength}+ letters per word · {totalAvailable} words hidden</p>
      </div>

      {/* Letter tiles */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', maxWidth: '560px', position: 'relative', zIndex: 10 }}>
        {tiles.map(tile => {
          const used = selected.includes(tile.id)
          return (
            <motion.button
              key={tile.id}
              layout
              whileHover={used ? undefined : { scale: 1.06, y: -2 }}
              whileTap={used ? undefined : { scale: 0.94 }}
              onClick={() => { if (!used) setSelected(prev => [...prev, tile.id]) }}
              disabled={used}
              aria-label={`Letter ${tile.letter.toUpperCase()}${used ? ' (used)' : ''}`}
              style={{ width: '58px', height: '58px', borderRadius: '14px', fontSize: '24px', fontWeight: 900, fontFamily: 'var(--font-display)', textTransform: 'uppercase', color: used ? 'rgba(255,255,255,0.18)' : '#FAFAFA', background: used ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.06)', border: `1px solid ${used ? 'rgba(255,255,255,0.05)' : 'rgba(52,211,153,0.25)'}`, backdropFilter: 'blur(8px)', boxShadow: used ? 'none' : '0 0 18px rgba(5,150,105,0.12)', cursor: used ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'color 0.15s, background 0.15s, border 0.15s' }}
            >
              {tile.letter}
            </motion.button>
          )
        })}
      </div>

      {/* Input row */}
      <motion.div
        animate={feedback === 'invalid' ? { x: [-7, 7, -5, 5, 0] } : feedback === 'valid' ? { scale: [1, 1.03, 1] } : { x: 0, scale: 1 }}
        transition={{ duration: 0.35 }}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: '560px', minHeight: '64px', padding: '12px 16px', borderRadius: '16px', position: 'relative', zIndex: 10, transition: 'background 0.15s, border 0.15s, box-shadow 0.15s', ...inputStyles[feedback] }}
      >
        {currentWord ? currentWord.split('').map((letter, i) => (
          <motion.span key={`${selected[i]}-${i}`} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', textTransform: 'uppercase', color: '#34D399', padding: '4px 10px', borderRadius: '8px', background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.2)' }}>
            {letter}
          </motion.span>
        )) : (
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>Click tiles or type a word…</span>
        )}
      </motion.div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '10px', position: 'relative', zIndex: 10 }}>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }} onClick={() => setTiles(prev => shuffleArray(prev))}
          aria-label="Shuffle tiles"
          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 18px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer' }}>
          <Shuffle size={14} /> Shuffle
        </motion.button>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }} onClick={() => setSelected([])}
          disabled={selected.length === 0}
          aria-label="Clear input"
          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 18px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: selected.length > 0 ? '#F87171' : 'rgba(255,255,255,0.2)', background: selected.length > 0 ? 'rgba(248,113,113,0.06)' : 'rgba(255,255,255,0.03)', border: `1px solid ${selected.length > 0 ? 'rgba(248,113,113,0.15)' : 'rgba(255,255,255,0.06)'}`, cursor: selected.length > 0 ? 'pointer' : 'default', transition: 'all 0.15s' }}>
          <Eraser size={14} /> Clear
        </motion.button>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.94 }} onClick={handleSubmit}
          disabled={selected.length === 0}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 26px', borderRadius: '12px', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: selected.length > 0 ? 'linear-gradient(135deg, #047857, #059669, #34D399)' : 'rgba(255,255,255,0.06)', boxShadow: selected.length > 0 ? '0 0 24px rgba(5,150,105,0.4)' : 'none', border: 'none', cursor: selected.length > 0 ? 'pointer' : 'default', opacity: selected.length === 0 ? 0.4 : 1, transition: 'all 0.15s' }}>
          <CornerDownLeft size={15} /> Submit
        </motion.button>
      </div>

      {/* Hints — appear after repeated wrong tries, partial reveals only */}
      <AnimatePresence>
        {hints.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: 8, height: 0 }}
            style={{ width: '100%', maxWidth: '560px', borderRadius: '16px', background: 'rgba(252,211,77,0.05)', border: '1px solid rgba(252,211,77,0.2)', overflow: 'hidden', position: 'relative', zIndex: 10 }}
          >
            <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(252,211,77,0.12)', display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Lightbulb size={13} color="#FCD34D" />
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#FCD34D' }}>Hints</p>
              <span style={{ marginLeft: 'auto', fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>more letters reveal with each miss</span>
            </div>
            <div style={{ padding: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {hints.map(h => (
                <span key={h.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '6px 12px', borderRadius: '10px', background: 'rgba(252,211,77,0.08)', border: '1px solid rgba(252,211,77,0.18)', fontFamily: 'var(--font-display)', fontSize: '15px', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  <span style={{ color: '#FCD34D' }}>{h.shown}</span>
                  <span style={{ color: 'rgba(255,255,255,0.3)' }}>{'·'.repeat(h.hidden)}</span>
                  <span style={{ marginLeft: '6px', fontSize: '10px', fontWeight: 700, letterSpacing: 0, color: 'rgba(255,255,255,0.3)' }}>({h.shown.length + h.hidden})</span>
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Found words */}
      <div style={{ width: '100%', maxWidth: '560px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden', position: 'relative', zIndex: 10 }}>
        <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Found words</p>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#34D399', fontVariantNumeric: 'tabular-nums' }}>{found.length} / {totalAvailable}</span>
        </div>
        <div style={{ padding: '12px 14px', display: 'flex', flexWrap: 'wrap', gap: '6px', minHeight: '52px', maxHeight: '132px', overflowY: 'auto', alignContent: 'flex-start' }}>
          {found.length === 0 ? (
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.18)', fontStyle: 'italic' }}>Your words appear here…</span>
          ) : (
            <AnimatePresence>
              {found.map(({ word, points }) => (
                <motion.span key={word} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px', borderRadius: '99px', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{word}</span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#34D399' }}>+{points}</span>
                </motion.span>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}
