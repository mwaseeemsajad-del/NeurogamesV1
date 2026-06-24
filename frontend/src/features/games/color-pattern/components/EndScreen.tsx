import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight } from 'lucide-react'
import type { GameScore, Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'

interface Props {
  score: GameScore
  difficulty: Difficulty
  totalBalls: number
  onPlayAgain: () => void
  onExit: () => void
}

export function EndScreen({ score, difficulty, totalBalls, onPlayAgain, onExit }: Props) {
  const accuracy = totalBalls > 0 ? Math.round((score.correct / (score.correct + score.incorrect)) * 100) || 0 : 0
  const finalScore = score.correct * 10 + score.maxCombo * 2
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const xpEarned = Math.round(score.xpEarned * cfg.xpMultiplier)

  const isPerfect = score.incorrect === 0 && score.correct === totalBalls
  const grade = accuracy >= 90 ? 'S' : accuracy >= 75 ? 'A' : accuracy >= 55 ? 'B' : accuracy >= 35 ? 'C' : 'D'
  const gradeColor = grade === 'S' ? '#FCD34D' : grade === 'A' ? '#34D399' : grade === 'B' ? '#A78BFA' : grade === 'C' ? '#F59E0B' : '#F87171'

  const STATS = [
    { label: 'Final Score',  value: finalScore.toLocaleString(), color: '#FAFAFA' },
    { label: 'Accuracy',     value: `${accuracy}%`,             color: accuracy >= 75 ? '#34D399' : '#F87171' },
    { label: 'Correct',      value: `${score.correct}/${totalBalls}`, color: '#818CF8' },
    { label: 'Max Combo',    value: `×${score.maxCombo}`,       color: '#FCD34D' },
    { label: 'XP Earned',    value: `+${xpEarned}`,            color: '#F59E0B' },
    { label: 'Time Used',    value: `${score.timeUsed}s`,       color: '#67E8F9' },
  ]

  const SKILL_XP = [
    { skill: 'Memory',   xp: Math.round(xpEarned * 0.35), color: '#818CF8' },
    { skill: 'Focus',    xp: Math.round(xpEarned * 0.3),  color: '#67E8F9' },
    { skill: 'Reaction', xp: Math.round(xpEarned * 0.2),  color: '#FCA5A5' },
    { skill: 'Pattern',  xp: Math.round(xpEarned * 0.15), color: '#F9A8D4' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 40%, rgba(124,58,237,0.15) 0%, rgba(9,9,15,0.95) 70%)',
        backdropFilter: 'blur(4px)',
        padding: '24px',
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ width: '100%', maxWidth: '600px' }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
            style={{ fontSize: '56px', marginBottom: '14px' }}
          >
            {isPerfect ? '🏆' : grade === 'A' ? '🌟' : grade === 'B' ? '👍' : '🎯'}
          </motion.div>

          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '64px', height: '64px', borderRadius: '16px',
            fontSize: '32px', fontWeight: 900, fontFamily: 'var(--font-display)',
            color: gradeColor,
            background: `${gradeColor}18`,
            border: `2px solid ${gradeColor}50`,
            marginBottom: '14px',
            boxShadow: `0 0 24px ${gradeColor}30`,
          }}>
            {grade}
          </div>

          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '6px' }}>
            {isPerfect ? 'Perfect Run!' : grade === 'S' || grade === 'A' ? 'Excellent!' : 'Game Over'}
          </h1>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>
            {difficulty} mode · {totalBalls} balls
          </p>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '20px' }}>
          {STATS.map(({ label, value, color }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              style={{
                padding: '14px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        {/* Skill XP */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', marginBottom: '20px' }}
        >
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', marginBottom: '12px' }}>Skill XP Earned</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {SKILL_XP.map(({ skill, xp, color }) => (
              <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', width: '60px' }}>{skill}</span>
                <div style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
                    style={{ height: '100%', background: color, borderRadius: '99px', boxShadow: `0 0 6px ${color}70` }}
                  />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 700, color, minWidth: '40px', textAlign: 'right' }}>+{xp}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onPlayAgain}
            style={{
              flex: 1, padding: '13px',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              fontSize: '14px', fontWeight: 800, color: '#fff',
              background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
              boxShadow: '0 0 20px rgba(124,58,237,0.3)',
              border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-display)',
            }}
          >
            <RotateCcw size={16} />
            Play Again
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onExit}
            style={{
              flex: 1, padding: '13px',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.7)',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              cursor: 'pointer',
            }}
          >
            <ArrowRight size={16} />
            Next Game
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
