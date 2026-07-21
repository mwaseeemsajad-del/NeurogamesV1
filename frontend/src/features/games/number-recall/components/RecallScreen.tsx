import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Delete, Check } from 'lucide-react'
import type { GameConfig } from '../types'

interface Props {
  sequence: number[]
  config: GameConfig
  videoUrl: string | null
  onSubmit: (input: number[]) => void
}

export function RecallScreen({ sequence, config, videoUrl, onSubmit }: Props) {
  const [input, setInput] = useState<number[]>([])
  const [currentEntry, setCurrentEntry] = useState('')
  const [shake, setShake] = useState(false)

  const max = config.maxNumber
  const maxDigits = max >= 10 ? 2 : 1
  const total = sequence.length
  const pendingCount = input.length + (currentEntry ? 1 : 0)
  const complete = pendingCount >= total

  function commitPending(then?: string) {
    const cur = parseInt(currentEntry, 10)
    if (currentEntry && cur >= 1 && cur <= max && input.length < total) {
      setInput(prev => [...prev, cur])
      setCurrentEntry(then ?? '')
    } else {
      setCurrentEntry(then ?? '')
    }
  }

  function handleDigit(d: string) {
    if (input.length >= total && !currentEntry) return
    const next = currentEntry + d
    const num = parseInt(next, 10)

    if (next.length > maxDigits || num > max) {
      commitPending(d)
      return
    }

    if (next.length === maxDigits) {
      if (num >= 1 && num <= max && input.length < total) {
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
    const finalInput = currentEntry && input.length < total ? [...input, parseInt(currentEntry, 10)] : input
    if (finalInput.length < total) return
    onSubmit(finalInput.slice(0, total))
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px', padding: '24px', overflow: 'hidden', background: '#09090F' }}>
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {/* Top bar */}
      <div style={{ position: 'absolute', top: '20px', left: '24px', right: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>{config.label} · {total} numbers</span>
        <span style={{ fontSize: '12px', fontWeight: 700, color: complete ? '#34D399' : 'rgba(255,255,255,0.4)' }}>
          {Math.min(pendingCount, total)} / {total} entered
        </span>
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '5px' }}>
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: i < input.length ? '#34D399' : 'rgba(255,255,255,0.12)', transition: 'background 0.15s' }} />
          ))}
        </div>
      </div>

      {/* Prompt */}
      <div style={{ textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(255,255,255,0.35)', marginBottom: '6px' }}>
          Recall the sequence
        </motion.p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          Enter all {total} numbers in order · Range 1–{max} · mistakes shown at the end
        </p>
      </div>

      {/* Input display — fixed slots so player sees what's left */}
      <motion.div
        animate={shake ? { x: [-6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', maxWidth: '520px', padding: '14px 16px', borderRadius: '16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', alignItems: 'center', position: 'relative', zIndex: 10 }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const filled = i < input.length
          const isPending = i === input.length && !!currentEntry
          return (
            <motion.div key={i} layout
              style={{ minWidth: '44px', height: '44px', padding: '0 8px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                background: filled ? 'rgba(52,211,153,0.12)' : isPending ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${filled ? 'rgba(52,211,153,0.25)' : isPending ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)'}` }}>
              <AnimatePresence>
                {(filled || isPending) && (
                  <motion.span initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    style={{ fontSize: '17px', fontWeight: 900, fontFamily: 'var(--font-display)', color: filled ? '#34D399' : '#FAFAFA' }}>
                    {filled ? input[i] : currentEntry}
                  </motion.span>
                )}
              </AnimatePresence>
              <span style={{ position: 'absolute', top: '2px', left: '5px', fontSize: '8px', color: 'rgba(255,255,255,0.2)', fontWeight: 700 }}>{i + 1}</span>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Numpad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', width: '240px', position: 'relative', zIndex: 10 }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
          <motion.button key={d} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }} onClick={() => handleDigit(d)}
            style={{ height: '56px', borderRadius: '12px', fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#FAFAFA', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {d}
          </motion.button>
        ))}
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
          style={{ height: '56px', borderRadius: '12px', color: currentEntry ? '#34D399' : 'rgba(255,255,255,0.15)', background: currentEntry ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.03)', border: `1px solid ${currentEntry ? 'rgba(52,211,153,0.25)' : 'rgba(255,255,255,0.06)'}`, cursor: currentEntry ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800, transition: 'all 0.12s' }}>
          ✓
        </motion.button>
      </div>

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleSubmit}
        disabled={!complete}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '13px 36px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: complete ? 'linear-gradient(135deg, #059669, #34D399)' : 'rgba(255,255,255,0.06)', boxShadow: complete ? '0 0 24px rgba(52,211,153,0.4)' : 'none', border: 'none', cursor: complete ? 'pointer' : 'default', opacity: complete ? 1 : 0.4, transition: 'all 0.15s', position: 'relative', zIndex: 10 }}>
        <Check size={16} /> {complete ? 'Check My Answer' : `Enter ${total - pendingCount} more`}
      </motion.button>
    </div>
  )
}
