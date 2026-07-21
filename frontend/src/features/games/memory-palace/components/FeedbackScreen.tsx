import { motion } from 'framer-motion'
import { ArrowRight, AlertTriangle } from 'lucide-react'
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
  const { sequenceLength, partialCorrect, correct } = result
  const accuracy = Math.round((partialCorrect / sequenceLength) * 100)
  const isLast = round >= totalRounds
  const willEnd = wrongCount >= MAX_WRONG

  const STATS = [
    { label: 'Sequence',  value: `${sequenceLength}`,                 color: '#818CF8' },
    { label: 'Recalled',  value: `${partialCorrect}/${sequenceLength}`, color: correct ? '#34D399' : '#F87171' },
    { label: 'Accuracy',  value: `${accuracy}%`,                      color: accuracy >= 80 ? '#34D399' : accuracy >= 50 ? '#F59E0B' : '#F87171' },
  ]

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Result header */}
        <div style={{ textAlign: 'center', padding: '24px', borderRadius: '20px', background: correct ? 'rgba(52,211,153,0.06)' : 'rgba(248,113,113,0.06)', border: `1px solid ${correct ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.2)'}` }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 300 }} style={{ fontSize: '44px', marginBottom: '10px' }}>
            {correct ? '🎉' : accuracy >= 60 ? '🙂' : '😤'}
          </motion.div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {correct ? 'Perfect!' : accuracy >= 60 ? 'So close!' : 'Round failed!'}
          </h2>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            {correct
              ? `Full sequence of ${sequenceLength} cards recalled`
              : `${partialCorrect} of ${sequenceLength} cards before the mistake`}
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
                ? 'Game over — 3 failed rounds reached'
                : `${wrongCount} / ${MAX_WRONG} failed rounds — ${MAX_WRONG - wrongCount} remaining`}
            </p>
          </motion.div>
        )}

        {/* Round stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {STATS.map(({ label, value, color }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ padding: '14px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onNext}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: willEnd ? 'linear-gradient(135deg, #991B1B, #DC2626)' : 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: willEnd ? '0 0 20px rgba(220,38,38,0.3)' : '0 0 24px rgba(124,58,237,0.4)', border: 'none', cursor: 'pointer' }}>
          {willEnd ? 'See Results' : isLast ? 'See Results' : `Round ${round + 1}`} <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  )
}
