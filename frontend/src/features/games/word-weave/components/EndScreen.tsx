import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight } from 'lucide-react'
import type { Difficulty, FoundWord, RoundOutcome } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'

interface Props {
  outcomes: RoundOutcome[]
  difficulty: Difficulty
  onPlayAgain: () => void
  onExit: () => void
}

export function EndScreen({ outcomes, difficulty, onPlayAgain, onExit }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const totalPoints = outcomes.reduce((sum, o) => sum + o.points, 0)
  const totalFound = outcomes.reduce((sum, o) => sum + o.found.length, 0)
  const totalAvailable = outcomes.reduce((sum, o) => sum + o.totalAvailable, 0)
  const accuracy = totalAvailable > 0 ? Math.round((totalFound / totalAvailable) * 100) : 0
  const xpEarned = Math.round((totalPoints / 10) * cfg.xpMultiplier)
  const bestWord = outcomes
    .flatMap(o => o.found)
    .reduce<FoundWord | null>((best, f) => (best === null || f.points > best.points ? f : best), null)

  const grade = accuracy >= 70 ? 'S' : accuracy >= 50 ? 'A' : accuracy >= 35 ? 'B' : accuracy >= 20 ? 'C' : 'D'
  const gradeColor = grade === 'S' ? '#FCD34D' : grade === 'A' ? '#34D399' : grade === 'B' ? '#A78BFA' : grade === 'C' ? '#F59E0B' : '#F87171'

  const STATS = [
    { label: 'Total Points', value: `${totalPoints}`,                    color: '#34D399' },
    { label: 'Words Found',  value: `${totalFound}/${totalAvailable}`,   color: '#5EEAD4' },
    { label: 'Accuracy',     value: `${accuracy}%`,                      color: accuracy >= 50 ? '#34D399' : '#F87171' },
    { label: 'XP Earned',    value: `+${xpEarned}`,                      color: '#F59E0B' },
  ]

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 30%, rgba(5,150,105,0.12) 0%, #09090F 65%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 280 }} style={{ fontSize: '52px', marginBottom: '12px' }}>
            {grade === 'S' ? '🏆' : grade === 'A' ? '🌟' : grade === 'B' ? '🧠' : '💪'}
          </motion.div>

          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '58px', height: '58px', borderRadius: '14px', fontSize: '28px', fontWeight: 900, fontFamily: 'var(--font-display)', color: gradeColor, background: `${gradeColor}18`, border: `2px solid ${gradeColor}50`, marginBottom: '12px', boxShadow: `0 0 20px ${gradeColor}30` }}>
            {grade}
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {grade === 'S' ? 'Master Weaver!' : grade === 'A' ? 'Excellent!' : grade === 'B' ? 'Good Work!' : 'Keep Training!'}
          </h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            {cfg.label} mode · {outcomes.length} rounds completed
          </p>
        </div>

        {/* Best word */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(52,211,153,0.05)', border: '1px solid rgba(52,211,153,0.2)', textAlign: 'center' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>Best word</p>
          {bestWord ? (
            <p style={{ fontSize: '24px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#34D399', textTransform: 'uppercase', letterSpacing: '0.06em', lineHeight: 1 }}>
              {bestWord.word} <span style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.4)' }}>+{bestWord.points}</span>
            </p>
          ) : (
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>No words found</p>
          )}
        </motion.div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {STATS.map(({ label, value, color }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>{label}</p>
              <p style={{ fontSize: '24px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        {/* Skill XP */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '12px' }}>Skill XP Earned</p>
          {[{ name: 'Creativity', pct: 0.55, color: '#34D399' }, { name: 'Learning', pct: 0.45, color: '#5EEAD4' }].map(({ name, pct, color }) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', width: '68px' }}>{name}</span>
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
            style={{ flex: 1, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #047857, #059669, #34D399)', boxShadow: '0 0 20px rgba(5,150,105,0.35)', border: 'none', cursor: 'pointer' }}>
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
