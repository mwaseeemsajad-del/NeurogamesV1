import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight, Check, X } from 'lucide-react'
import type { GameConfig, GameResult } from '../types'

interface Props {
  result: GameResult
  config: GameConfig
  onPlayAgain: () => void
  onExit: () => void
}

export function EndScreen({ result, config, onPlayAgain, onExit }: Props) {
  const { sequence, userInput, correctCount, mistakeCount, xpEarned } = result
  const accuracy = Math.round((correctCount / sequence.length) * 100)
  const grade = accuracy === 100 ? 'S' : accuracy >= 80 ? 'A' : accuracy >= 60 ? 'B' : accuracy >= 40 ? 'C' : 'D'
  const gradeColor = grade === 'S' ? '#FCD34D' : grade === 'A' ? '#34D399' : grade === 'B' ? '#A78BFA' : grade === 'C' ? '#F59E0B' : '#F87171'

  const STATS = [
    { label: 'Mistakes',  value: `${mistakeCount} / ${sequence.length}`, color: mistakeCount === 0 ? '#34D399' : '#F87171' },
    { label: 'Correct',   value: `${correctCount} / ${sequence.length}`, color: '#34D399' },
    { label: 'Accuracy',  value: `${accuracy}%`,                          color: accuracy >= 80 ? '#34D399' : '#F59E0B' },
    { label: 'XP Earned', value: `+${xpEarned}`,                          color: '#F59E0B' },
  ]

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 30%, rgba(52,211,153,0.1) 0%, #09090F 65%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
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
            {mistakeCount === 0 ? 'Flawless Recall!' : mistakeCount === 1 ? 'So Close!' : accuracy >= 60 ? 'Good Effort!' : 'Keep Training!'}
          </h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            {mistakeCount === 0
              ? `${config.label} mode · every number in the right place`
              : `${config.label} mode · ${mistakeCount} number${mistakeCount !== 1 ? 's' : ''} had a mistake`}
          </p>
        </div>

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

        {/* Sequence comparison */}
        <div style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
          <div style={{ padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Where the mistakes were</p>
          </div>
          <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.25)', marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Correct sequence</p>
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

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onPlayAgain}
            style={{ flex: 1, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #059669, #34D399)', boxShadow: '0 0 20px rgba(52,211,153,0.3)', border: 'none', cursor: 'pointer' }}>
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
