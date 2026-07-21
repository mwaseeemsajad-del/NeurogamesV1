import { motion } from 'framer-motion'
import { Check, X, ArrowRight, AlertTriangle, Sparkles, Zap } from 'lucide-react'
import type { RoundResult } from '../types'
import { MAX_FAILED } from '../types'

interface Props {
  result: RoundResult
  round: number
  totalRounds: number
  failedRounds: number
  streak: number
  onNext: () => void
}

export function FeedbackScreen({ result, round, totalRounds, failedRounds, streak, onNext }: Props) {
  const { targetCount, correctPicks, perfect, failed, xpGained } = result
  const accuracy = Math.round((correctPicks / targetCount) * 100)
  const isLast = round >= totalRounds
  const willEnd = failedRounds >= MAX_FAILED

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Result header */}
        <div style={{ textAlign: 'center', padding: '24px', borderRadius: '20px', background: perfect ? 'rgba(52,211,153,0.06)' : failed ? 'rgba(248,113,113,0.06)' : 'rgba(245,158,11,0.06)', border: `1px solid ${perfect ? 'rgba(52,211,153,0.25)' : failed ? 'rgba(248,113,113,0.2)' : 'rgba(245,158,11,0.2)'}` }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 300 }} style={{ fontSize: '44px', marginBottom: '10px' }}>
            {perfect ? '🎯' : failed ? '😵' : '🙂'}
          </motion.div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {perfect ? 'Perfect Tracking!' : failed ? 'Lost Track!' : 'Close!'}
          </h2>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>
            {correctPicks} / {targetCount} targets found · {accuracy}% accuracy
          </p>

          {perfect && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '10px', fontSize: '11px', fontWeight: 700, padding: '4px 12px', borderRadius: '99px', color: '#A78BFA', background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.3)' }}>
              <Sparkles size={11} /> Perfect Round
              {streak > 1 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#FCD34D', marginLeft: '4px' }}>
                  <Zap size={10} /> ×{streak}
                </span>
              )}
            </motion.div>
          )}

          {xpGained > 0 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} style={{ marginTop: '8px', fontSize: '13px', fontWeight: 700, color: '#F59E0B' }}>
              +{xpGained} XP
            </motion.p>
          )}
        </div>

        {/* Failed round warning */}
        {failed && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '12px', background: willEnd ? 'rgba(248,113,113,0.1)' : 'rgba(245,158,11,0.08)', border: `1px solid ${willEnd ? 'rgba(248,113,113,0.3)' : 'rgba(245,158,11,0.2)'}` }}>
            <AlertTriangle size={15} color={willEnd ? '#F87171' : '#F59E0B'} />
            <p style={{ fontSize: '12px', fontWeight: 600, color: willEnd ? '#F87171' : '#F59E0B' }}>
              {willEnd
                ? 'Game over — 3 failed rounds reached'
                : `${failedRounds} / ${MAX_FAILED} failed rounds — ${MAX_FAILED - failedRounds} remaining`}
            </p>
          </motion.div>
        )}

        {/* Picks breakdown */}
        <div style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Your picks</p>
          </div>
          <div style={{ padding: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {Array.from({ length: targetCount }).map((_, i) => {
              const hit = i < correctPicks
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  style={{ width: '42px', height: '42px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: hit ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)', border: `1px solid ${hit ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}` }}>
                  {hit ? <Check size={16} color="#34D399" strokeWidth={3} /> : <X size={16} color="#F87171" strokeWidth={3} />}
                </motion.div>
              )
            })}
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onNext}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: willEnd ? 'linear-gradient(135deg, #991B1B, #DC2626)' : 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: willEnd ? '0 0 20px rgba(220,38,38,0.3)' : '0 0 24px rgba(124,58,237,0.4)', border: 'none', cursor: 'pointer' }}>
          {willEnd || isLast ? 'See Results' : `Round ${round + 1}`} <ArrowRight size={16} />
        </motion.button>
      </motion.div>
    </div>
  )
}
