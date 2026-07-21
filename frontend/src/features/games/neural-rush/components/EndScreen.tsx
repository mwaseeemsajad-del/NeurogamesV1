import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight } from 'lucide-react'
import type { Difficulty, GameScore } from '../types'
import { DIFFICULTY_CONFIGS, computeAccuracy, computeXp, getAvgMs } from '../types'

interface Props {
  score: GameScore
  difficulty: Difficulty
  onPlayAgain: () => void
  onExit: () => void
}

export function EndScreen({ score, difficulty, onPlayAgain, onExit }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const accuracy = computeAccuracy(score)
  const avgMs = getAvgMs(score)
  const xpEarned = computeXp(score, difficulty)

  const verdict = avgMs !== null && avgMs < 350
    ? { title: 'Lightning!', emoji: '⚡', color: '#FCD34D', line: 'Elite reaction speed' }
    : avgMs !== null && avgMs < 500
      ? { title: 'Sharp!', emoji: '🎯', color: '#34D399', line: 'Fast and controlled' }
      : { title: 'Keep Training!', emoji: '💪', color: '#FB923C', line: 'Speed builds with reps' }

  const STATS = [
    { label: 'Points',      value: `${score.points}`,                          color: '#FB923C' },
    { label: 'Accuracy',    value: `${accuracy}%`,                             color: accuracy >= 80 ? '#34D399' : '#F87171' },
    { label: 'Avg React',   value: avgMs !== null ? `${avgMs}ms` : '—',        color: '#67E8F9' },
    { label: 'Best React',  value: score.bestMs !== null ? `${score.bestMs}ms` : '—', color: '#FCD34D' },
    { label: 'Best Streak', value: `${score.longestStreak}`,                   color: '#A78BFA' },
    { label: 'XP Earned',   value: `+${xpEarned}`,                             color: '#F59E0B' },
  ]

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 30%, rgba(234,88,12,0.12) 0%, #09090F 65%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 280 }} style={{ fontSize: '52px', marginBottom: '12px' }}>
            {verdict.emoji}
          </motion.div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: verdict.color, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {verdict.title}
          </h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            {verdict.line} · {cfg.label} mode · {score.trialsPlayed} trials · {score.hits} hits · {score.falseAlarms} false alarms
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {STATS.map(({ label, value, color }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ padding: '16px 10px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '21px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        {/* Skill XP */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '12px' }}>Skill XP Earned</p>
          {[{ name: 'Reaction', pct: 0.6, color: '#FB923C' }, { name: 'Focus', pct: 0.4, color: '#67E8F9' }].map(({ name, pct, color }) => (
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
            style={{ flex: 1, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #C2410C, #EA580C, #FB923C)', boxShadow: '0 0 20px rgba(234,88,12,0.35)', border: 'none', cursor: 'pointer' }}>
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
