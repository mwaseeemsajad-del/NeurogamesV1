import { motion } from 'framer-motion'
import { LogOut, RotateCcw, Settings2 } from 'lucide-react'
import type { GameConfig, SessionSummary } from '../types'
import { COLOR_BY_ID, DIFF_META } from '../types'
import { animations } from '@/styles/animations'

function Stat({ label, value, color = '#FAFAFA' }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', padding: '12px 14px' }}>
      <p style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color, lineHeight: 1.2 }}>{value}</p>
      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', marginTop: '3px' }}>{label}</p>
    </div>
  )
}

interface Props {
  summary: SessionSummary
  config: GameConfig
  onPlayAgain: () => void
  onChangeSettings: () => void
  onExit: () => void
}

export function EndScreen({ summary, config, onPlayAgain, onChangeSettings, onExit }: Props) {
  const meta = DIFF_META[config.difficulty]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ position: 'absolute', inset: 0, zIndex: 60, overflowY: 'auto', background: 'rgba(9,9,15,0.94)', backdropFilter: 'blur(16px)', display: 'flex', justifyContent: 'center', padding: '32px 20px' }}
    >
      <motion.div
        variants={animations.staggerContainer}
        initial="initial"
        animate="animate"
        style={{ width: '100%', maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '18px', margin: 'auto' }}
      >
        {/* Rating */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '10px' }}>
            Session complete · {meta.label}
          </p>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Performance Rating</p>
          <motion.p
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.15 }}
            style={{ fontSize: '76px', fontWeight: 900, fontFamily: 'var(--font-display)', letterSpacing: '-0.04em', lineHeight: 1, margin: '6px 0', color: summary.score >= 0 ? '#E879F9' : '#F87171', textShadow: '0 0 40px rgba(232,121,249,0.4)' }}
          >
            {summary.score}
          </motion.p>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)' }}>
            Final Score: <span style={{ fontWeight: 800, color: '#FAFAFA' }}>{summary.score} / {summary.maxScore}</span>
          </p>
        </motion.div>

        {/* Stats grid */}
        <motion.div variants={animations.slideUp} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
          <Stat label="Correct" value={summary.correct} color="#34D399" />
          <Stat label="Incorrect" value={summary.incorrect} color="#F87171" />
          <Stat label="Missed" value={summary.missed} color="#FBBF24" />
          <Stat label="Perfect Rounds" value={`${summary.perfectRounds} / ${summary.rounds.length}`} />
          <Stat label="Longest Perfect Sequence" value={summary.longestPerfectSequence} />
          <Stat label="Avg Response" value={summary.avgResponseMs ? `${(summary.avgResponseMs / 1000).toFixed(2)}s` : '—'} />
        </motion.div>

        {/* Round breakdown */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.45)' }}>Round breakdown</p>
          {summary.rounds.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.3)', width: '24px' }}>{i + 1}</span>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', flex: 1 }}>
                {r.target.map((colorId, j) => {
                  const ok = r.input[j] === colorId
                  const answered = r.input[j] !== undefined
                  return (
                    <span
                      key={j}
                      title={answered ? (ok ? 'correct' : 'incorrect') : 'missed'}
                      style={{
                        width: '16px', height: '16px', borderRadius: '5px',
                        background: COLOR_BY_ID[colorId].hex,
                        opacity: ok ? 1 : 0.35,
                        border: ok ? '1px solid rgba(255,255,255,0.4)' : answered ? '1px solid #F87171' : '1px dashed rgba(255,255,255,0.4)',
                      }}
                    />
                  )
                })}
              </div>
              <span style={{ fontSize: '11px', fontWeight: 800, fontFamily: 'var(--font-display)', color: r.points >= 0 ? '#34D399' : '#F87171', minWidth: '32px', textAlign: 'right' }}>
                {r.points >= 0 ? '+' : ''}{r.points}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div variants={animations.slideUp} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onPlayAgain}
            style={{ flex: 2, minWidth: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '13px', borderRadius: '12px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #C026D3, #E879F9)', boxShadow: '0 0 20px rgba(192,38,211,0.3)', border: 'none', cursor: 'pointer' }}>
            <RotateCcw size={15} /> Play Again
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onChangeSettings}
            style={{ flex: 1, minWidth: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '13px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
            <Settings2 size={14} /> Settings
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={onExit}
            style={{ flex: 1, minWidth: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '13px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
            <LogOut size={14} /> Exit
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
