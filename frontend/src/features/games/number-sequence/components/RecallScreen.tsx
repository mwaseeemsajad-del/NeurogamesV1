import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Delete, Check, AlertCircle } from 'lucide-react'
import type { Difficulty } from '../types'
import { DIFFICULTY_CONFIGS, MAX_WRONG } from '../types'

interface Props {
  sequence: number[]
  difficulty: Difficulty
  round: number
  totalRounds: number
  wrongCount: number
  videoUrl: string | null
  onSubmit: (input: number[]) => void
}

export function RecallScreen({ sequence, difficulty, round, totalRounds, wrongCount, videoUrl, onSubmit }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const [input, setInput] = useState<number[]>([])
  const [currentEntry, setCurrentEntry] = useState('')
  const [shake, setShake] = useState(false)

  const maxDigits = cfg.maxNumber >= 10 ? 2 : 1
  const max = cfg.maxNumber

  function commitPending(then?: string) {
    const cur = parseInt(currentEntry, 10)
    if (currentEntry && cur >= 1 && cur <= max) {
      setInput(prev => [...prev, cur])
      setCurrentEntry(then ?? '')
    } else {
      setCurrentEntry(then ?? '')
    }
  }

  function handleDigit(d: string) {
    const next = currentEntry + d
    const num = parseInt(next, 10)

    if (next.length > maxDigits || num > max) {
      // can't extend — commit whatever is pending, start fresh with d
      commitPending(d)
      return
    }

    if (next.length === maxDigits) {
      // full width reached — commit immediately
      if (num >= 1 && num <= max) {
        setInput(prev => [...prev, num])
        setCurrentEntry('')
      } else {
        setShake(true)
        setTimeout(() => setShake(false), 400)
        setCurrentEntry('')
      }
      return
    }

    setCurrentEntry(next)
  }

  function handleBackspace() {
    if (currentEntry.length > 0) setCurrentEntry(c => c.slice(0, -1))
    else if (input.length > 0) setInput(prev => prev.slice(0, -1))
  }

  function handleSubmit() {
    if (input.length === 0 && !currentEntry) return
    const finalInput = currentEntry ? [...input, parseInt(currentEntry, 10)] : input
    onSubmit(finalInput)
  }

  const remaining = MAX_WRONG - wrongCount
  const errorColor = remaining === 1 ? '#F87171' : remaining === 2 ? '#F59E0B' : '#34D399'

  return (
    <div style={{ position: 'relative', minHeight: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px', padding: '24px', overflow: 'hidden' }}>
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.3 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.72)' }} />
        </>
      )}
      {!videoUrl && <div style={{ position: 'absolute', inset: 0, background: '#09090F' }} />}

      {/* Top bar */}
      <div style={{ position: 'absolute', top: '20px', left: '24px', right: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Round {round} / {totalRounds}</span>
        {/* Wrong counter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '99px', background: `${errorColor}12`, border: `1px solid ${errorColor}30` }}>
          <AlertCircle size={12} color={errorColor} />
          <span style={{ fontSize: '11px', fontWeight: 700, color: errorColor }}>{remaining} chance{remaining !== 1 ? 's' : ''} left</span>
        </div>
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '5px' }}>
          {Array.from({ length: sequence.length }).map((_, i) => (
            <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: i < input.length ? '#A78BFA' : 'rgba(255,255,255,0.12)', transition: 'background 0.15s' }} />
          ))}
        </div>
      </div>

      {/* Prompt */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          Recall the sequence
        </motion.p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>{sequence.length} numbers in order · Range 1–{cfg.maxNumber}</p>
      </div>

      {/* Input display */}
      <motion.div
        animate={shake ? { x: [-6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', maxWidth: '520px', minHeight: '72px', padding: '12px 16px', borderRadius: '16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', alignItems: 'center', position: 'relative', zIndex: 10 }}
      >
        <AnimatePresence>
          {input.map((num, i) => (
            <motion.span key={i} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}
              style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#A78BFA', padding: '4px 10px', borderRadius: '8px', background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.2)' }}>
              {num}
            </motion.span>
          ))}
        </AnimatePresence>
        {currentEntry && (
          <span style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', padding: '4px 10px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
            {currentEntry}
          </span>
        )}
        {input.length === 0 && !currentEntry && (
          <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>Start typing…</span>
        )}
      </motion.div>

      {/* Numpad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', width: '240px', position: 'relative', zIndex: 10 }}>
        {['1','2','3','4','5','6','7','8','9'].map(d => (
          <motion.button key={d} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }} onClick={() => handleDigit(d)}
            style={{ height: '56px', borderRadius: '12px', fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#FAFAFA', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {d}
          </motion.button>
        ))}
        {/* Row 4: DEL | 0 | ✓ */}
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }} onClick={handleBackspace}
          style={{ height: '56px', borderRadius: '12px', color: '#F87171', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.12)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Delete size={18} />
        </motion.button>
        <motion.button key="0" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }} onClick={() => handleDigit('0')}
          style={{ height: '56px', borderRadius: '12px', fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#FAFAFA', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          0
        </motion.button>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }} onClick={() => commitPending()}
          disabled={!currentEntry}
          style={{ height: '56px', borderRadius: '12px', color: currentEntry ? '#A78BFA' : 'rgba(255,255,255,0.15)', background: currentEntry ? 'rgba(167,139,250,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${currentEntry ? 'rgba(167,139,250,0.25)' : 'rgba(255,255,255,0.06)'}`, cursor: currentEntry ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800, transition: 'all 0.12s' }}>
          ✓
        </motion.button>
      </div>

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleSubmit}
        disabled={input.length === 0 && !currentEntry}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '13px 36px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: (input.length > 0 || currentEntry) ? 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)' : 'rgba(255,255,255,0.06)', boxShadow: (input.length > 0 || currentEntry) ? '0 0 24px rgba(124,58,237,0.4)' : 'none', border: 'none', cursor: (input.length > 0 || currentEntry) ? 'pointer' : 'default', opacity: (input.length === 0 && !currentEntry) ? 0.4 : 1, transition: 'all 0.15s', position: 'relative', zIndex: 10 }}>
        <Check size={16} /> Submit Answer
      </motion.button>
    </div>
  )
}
