import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight } from 'lucide-react'
import type { GameScore, Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'

interface Props {
  score: GameScore
  difficulty: Difficulty
  gameOverReason: 'completed' | 'tooManyWrong'
  onPlayAgain: () => void
  onExit: () => void
}

export function EndScreen({ score, difficulty, gameOverReason, onPlayAgain, onExit }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const accuracy = score.totalTargets > 0 ? Math.round((score.totalCorrectPicks / score.totalTargets) * 100) : 0
  const grade = accuracy === 100 ? 'S' : accuracy >= 80 ? 'A' : accuracy >= 60 ? 'B' : accuracy >= 40 ? 'C' : 'D'
  const gradeColor = grade === 'S' ? '#FCD34D' : grade === 'A' ? '#34D399' : grade === 'B' ? '#A78BFA' : grade === 'C' ? '#F59E0B' : '#F87171'
  const xpEarned = Math.round(score.xpEarned * cfg.xpMultiplier)
  const eliminated = gameOverReason === 'tooManyWrong'

  const STATS = [
    { label: 'Accuracy',       value: `${accuracy}%`,                                       color: accuracy >= 80 ? '#34D399' : '#F87171', wide: false },
    { label: 'Perfect Rounds', value: `${score.perfectRounds}/${score.roundsPlayed}`,       color: '#A78BFA', wide: false },
    { label: 'Correct Picks',  value: `${score.totalCorrectPicks}/${score.totalTargets}`,   color: '#67E8F9', wide: false },
    { label: 'Best Streak',    value: `${score.longestStreak}`,                             color: '#FCD34D', wide: false },
    { label: 'XP Earned',      value: `+${xpEarned}`,                                       color: '#F59E0B', wide: true  },
  ]

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 30%, rgba(124,58,237,0.12) 0%, #09090F 65%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 280 }} style={{ fontSize: '52px', marginBottom: '12px' }}>
            {eliminated ? '💀' : grade === 'S' ? '🏆' : grade === 'A' ? '🌟' : grade === 'B' ? '🎯' : '💪'}
          </motion.div>

          {!eliminated && (
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '58px', height: '58px', borderRadius: '14px', fontSize: '28px', fontWeight: 900, fontFamily: 'var(--font-display)', color: gradeColor, background: `${gradeColor}18`, border: `2px solid ${gradeColor}50`, marginBottom: '12px', boxShadow: `0 0 20px ${gradeColor}30` }}>
              {grade}
            </div>
          )}

          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {eliminated ? 'Eliminated!' : grade === 'S' ? 'Laser Focus!' : grade === 'A' ? 'Excellent!' : grade === 'B' ? 'Good Work!' : 'Keep Training!'}
          </h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            {eliminated ? '3 failed rounds · game ended early' : `${cfg.label} mode · ${score.roundsPlayed} rounds completed`}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {STATS.map(({ label, value, color, wide }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center', gridColumn: wide ? '1 / -1' : 'auto' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '24px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        {/* Skill XP */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '12px' }}>Skill XP Earned</p>
          {[{ name: 'Focus', pct: 0.6, color: '#67E8F9' }, { name: 'Reaction', pct: 0.4, color: '#FCA5A5' }].map(({ name, pct, color }) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', width: '56px' }}>{name}</span>
              <div style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }}
                  style={{ height: '100%', background: color, borderRadius: '99px', boxShadow: `0 0 6px ${color}70` }} />
              </div>
              <span style={{ fontSize: '12px', fontWeight: 700, color, minWidth: '36px', textAlign: 'right' }}>+{Math.round(xpEarned * pct)}</span>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onPlayAgain}
            style={{ flex: 1, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: '0 0 20px rgba(124,58,237,0.35)', border: 'none', cursor: 'pointer' }}>
            <RotateCcw size={15} /> Play Again
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onExit}
            style={{ flex: 1, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer' }}>
            <ArrowRight size={15} /> Exit
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}
