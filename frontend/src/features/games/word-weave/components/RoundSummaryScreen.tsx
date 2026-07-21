import { motion } from 'framer-motion'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import type { RoundOutcome } from '../types'
import { MAX_FAILED_ATTEMPTS } from '../types'

interface Props {
  outcome: RoundOutcome
  round: number
  totalRounds: number
  outOfAttempts?: boolean
  onNext: () => void
}

export function RoundSummaryScreen({ outcome, round, totalRounds, outOfAttempts = false, onNext }: Props) {
  const { found, totalAvailable, points } = outcome
  const bestWord = found.reduce<{ word: string; points: number } | null>(
    (best, f) => (best === null || f.points > best.points ? f : best),
    null
  )
  const ratio = totalAvailable > 0 ? found.length / totalAvailable : 0
  const isLast = round >= totalRounds || outOfAttempts
  const emoji = outOfAttempts ? '💥' : ratio >= 0.7 ? '🏆' : ratio >= 0.4 ? '🌟' : found.length > 0 ? '🧠' : '⏳'
  const title = outOfAttempts ? 'Out of Attempts!' : ratio >= 0.7 ? 'Word Wizard!' : ratio >= 0.4 ? 'Great Round!' : found.length > 0 ? 'Nice Effort!' : 'Time Flew By!'

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Result header */}
        <div style={{ textAlign: 'center', padding: '24px', borderRadius: '20px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.25)' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 300 }} style={{ fontSize: '44px', marginBottom: '10px' }}>
            {emoji}
          </motion.div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {title}
          </h2>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            Round {round} / {totalRounds} · {found.length} / {totalAvailable} words found
          </p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} style={{ marginTop: '8px', fontSize: '13px', fontWeight: 700, color: '#34D399' }}>
            +{points} points
          </motion.p>
        </div>

        {/* Out of attempts warning */}
        {outOfAttempts && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '12px', background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)' }}>
            <AlertTriangle size={15} color="#F87171" />
            <p style={{ fontSize: '12px', fontWeight: 600, color: '#F87171' }}>
              {MAX_FAILED_ATTEMPTS} wrong submissions used — game over
            </p>
          </motion.div>
        )}

        {/* Best word */}
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>Best word</p>
          {bestWord ? (
            <p style={{ fontSize: '22px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#34D399', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {bestWord.word} <span style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.4)' }}>+{bestWord.points}</span>
            </p>
          ) : (
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>No words this round</p>
          )}
        </motion.div>

        {/* Words found */}
        {found.length > 0 && (
          <div style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
            <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Your words</p>
            </div>
            <div style={{ padding: '14px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {found.map(({ word, points: pts }, i) => (
                <motion.span key={word} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.03 }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 10px', borderRadius: '99px', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{word}</span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#34D399' }}>+{pts}</span>
                </motion.span>
              ))}
            </div>
          </div>
        )}

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onNext}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #047857, #059669, #34D399)', boxShadow: '0 0 24px rgba(5,150,105,0.4)', border: 'none', cursor: 'pointer' }}>
          {isLast ? 'See Results' : `Round ${round + 1}`} <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  )
}
