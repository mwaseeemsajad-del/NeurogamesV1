import { motion } from 'framer-motion'
import { ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react'
import type { GameConfig, GameScore } from '../types'
import { DIFFICULTY_PRESETS, computeAccuracy, computeXp } from '../types'

interface Props {
  score: GameScore
  config: GameConfig
  onPlayAgain: () => void
  onChangeSettings: () => void
  onExit: () => void
}

export function EndScreen({ score, config, onPlayAgain, onChangeSettings, onExit }: Props) {
  const accuracy = computeAccuracy(score)
  const xpEarned = computeXp(score, config.difficulty)
  const label = config.difficulty === 'custom' ? 'Custom' : DIFFICULTY_PRESETS[config.difficulty].label

  const verdict = accuracy >= 90
    ? { title: 'Eagle Eye!', emoji: '◎', color: '#34D399', line: 'Colour and shape, both locked in' }
    : accuracy >= 70
      ? { title: 'Sharp Run!', emoji: '◇', color: '#38BDF8', line: 'Good colour-and-shape discipline' }
      : accuracy >= 45
        ? { title: 'Getting There', emoji: '💪', color: '#F59E0B', line: 'Read the bar first, then the sky' }
        : { title: 'Keep Training', emoji: '🌱', color: '#FB923C', line: 'Slow down and check the colour first' }

  const STATS: { label: string; value: string; color: string }[] = [
    { label: 'Points',       value: `${score.points}`,     color: score.points >= 0 ? '#38BDF8' : '#F87171' },
    { label: 'Accuracy',     value: `${accuracy}%`,        color: accuracy >= 70 ? '#34D399' : '#F87171' },
    { label: 'Popped',       value: `${score.popped}`,     color: '#34D399' },
    { label: 'Wrong Mark',   value: `${score.wrongColor}`, color: '#F87171' },
    { label: 'Got Away',     value: `${score.gotAway}`,    color: '#9CA3AF' },
    { label: 'Best Combo',   value: `×${score.maxCombo}`,  color: '#FCD34D' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 60, minHeight: '100svh', overflowY: 'auto',
        // opaque base under the glow so nothing from the arena or a background
        // video bleeds through the stat cards
        backgroundColor: '#09090F',
        backgroundImage: 'radial-gradient(ellipse at 50% 25%, rgba(14,165,233,0.16) 0%, rgba(9,9,15,0) 62%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px',
      }}
    >
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        <div style={{ textAlign: 'center', marginBottom: '4px' }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 280 }} style={{ fontSize: '52px', marginBottom: '12px' }}>
            {verdict.emoji}
          </motion.div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: verdict.color, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            {verdict.title}
          </h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)' }}>
            {verdict.line} · {label} mode · {config.duration}s · target swapped every {config.switchMs / 1000}s
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
          {STATS.map(({ label: l, value, color }) => (
            <motion.div key={l} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ padding: '16px 10px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '6px' }}>{l}</p>
              <p style={{ fontSize: '21px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1 }}>{value}</p>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
            <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)' }}>Skill XP Earned</p>
            <p style={{ fontSize: '14px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#F59E0B' }}>+{xpEarned}</p>
          </div>
          {[{ name: 'Focus', pct: 0.4, color: '#67E8F9' }, { name: 'Reaction', pct: 0.35, color: '#FCA5A5' }, { name: 'Pattern', pct: 0.25, color: '#F9A8D4' }].map(({ name, pct, color }) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', width: '62px' }}>{name}</span>
              <div style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 0.9, delay: 0.4, ease: 'easeOut' }}
                  style={{ height: '100%', background: color, borderRadius: '99px', boxShadow: `0 0 6px ${color}70` }} />
              </div>
              <span style={{ fontSize: '12px', fontWeight: 700, color, minWidth: '36px', textAlign: 'right' }}>+{Math.round(xpEarned * pct)}</span>
            </div>
          ))}
        </motion.div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onPlayAgain}
            style={{ flex: '1 1 160px', padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #0369A1, #0EA5E9, #38BDF8)', boxShadow: '0 0 20px rgba(14,165,233,0.35)', border: 'none', cursor: 'pointer' }}>
            <RotateCcw size={15} /> Play Again
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onChangeSettings}
            style={{ flex: '1 1 130px', padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer' }}>
            <SlidersHorizontal size={15} /> Settings
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onExit}
            style={{ flex: '1 1 110px', padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', cursor: 'pointer' }}>
            <ArrowRight size={15} /> Exit
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
