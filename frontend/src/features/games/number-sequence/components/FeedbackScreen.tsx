import { motion } from 'framer-motion'
import { Check, X, ArrowRight, AlertTriangle } from 'lucide-react'
import type { RoundResult } from '../types'
import { MAX_WRONG } from '../types'

interface Props {
  result: RoundResult
  round: number
  totalRounds: number
  wrongCount: number
  xpGained: number
  onNext: () => void
}

export function FeedbackScreen({ result, round, totalRounds, wrongCount, xpGained, onNext }: Props) {
  const { sequence, userInput, correct, partialCorrect } = result
  const accuracy = Math.round((partialCorrect / sequence.length) * 100)
  const isLast = round >= totalRounds
  const willEnd = wrongCount >= MAX_WRONG

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Result header */}
        <div style={{ textAlign: 'center', padding: '24px', borderRadius: '20px', background: correct ? 'rgba(52,211,153,0.06)' : 'rgba(248,113,113,0.06)', border: `1px solid ${correct ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.2)'}` }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 300 }} style={{ fontSize: '44px', marginBottom: '10px' }}>
            {correct ? '🎉' : accuracy >= 60 ? '🙂' : '😤'}
          </motion.div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {correct ? 'Perfect!' : accuracy >= 60 ? 'Close!' : 'Wrong!'}
          </h2>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            {partialCorrect} / {sequence.length} correct · {accuracy}% accuracy
          </p>
          {xpGained > 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} style={{ marginTop: '8px', fontSize: '13px', fontWeight: 700, color: '#F59E0B' }}>
              +{xpGained} XP
            </motion.p>
          )}
        </div>

        {/* Wrong count warning */}
        {!correct && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '12px', background: willEnd ? 'rgba(248,113,113,0.1)' : 'rgba(245,158,11,0.08)', border: `1px solid ${willEnd ? 'rgba(248,113,113,0.3)' : 'rgba(245,158,11,0.2)'}` }}>
            <AlertTriangle size={15} color={willEnd ? '#F87171' : '#F59E0B'} />
            <p style={{ fontSize: '12px', fontWeight: 600, color: willEnd ? '#F87171' : '#F59E0B' }}>
              {willEnd
                ? 'Game over — 3 wrong answers reached'
                : `${wrongCount} / ${MAX_WRONG} wrong answers — ${MAX_WRONG - wrongCount} remaining`}
            </p>
          </motion.div>
        )}

        {/* Sequence comparison */}
        <div style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Sequence comparison</p>
          </div>
          <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.25)', marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Correct</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {sequence.map((num, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', position: 'relative' }}>
                    <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#34D399' }}>{num}</span>
                    <span style={{ position: 'absolute', top: '2px', left: '4px', fontSize: '8px', color: 'rgba(255,255,255,0.2)', fontWeight: 700 }}>{i + 1}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            <div>
              <p style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.25)', marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Your answer</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {sequence.map((_, i) => {
                  const val = userInput[i]
                  const isCorrect = val === sequence[i]
                  const hasVal = val !== undefined
                  return (
                    <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04 }}
                      style={{ width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', background: !hasVal ? 'rgba(255,255,255,0.03)' : isCorrect ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', border: `1px solid ${!hasVal ? 'rgba(255,255,255,0.08)' : isCorrect ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}` }}>
                      <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: !hasVal ? 'rgba(255,255,255,0.2)' : isCorrect ? '#34D399' : '#F87171' }}>
                        {hasVal ? val : '—'}
                      </span>
                      <div style={{ position: 'absolute', top: '2px', right: '2px' }}>
                        {hasVal && (isCorrect ? <Check size={8} color="#34D399" strokeWidth={3} /> : <X size={8} color="#F87171" strokeWidth={3} />)}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onNext}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: willEnd ? 'linear-gradient(135deg, #991B1B, #DC2626)' : 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: willEnd ? '0 0 20px rgba(220,38,38,0.3)' : '0 0 24px rgba(124,58,237,0.4)', border: 'none', cursor: 'pointer' }}>
          {willEnd ? 'See Results' : isLast ? 'See Results' : `Round ${round + 1}`} <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  )
}
