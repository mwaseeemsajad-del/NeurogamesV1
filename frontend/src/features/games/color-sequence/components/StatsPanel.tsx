import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, Trash2 } from 'lucide-react'
import { clearColorSessions, getColorStats } from '../stats'
import { animations } from '@/styles/animations'

function StatCell({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '10px 12px' }}>
      <p style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', lineHeight: 1.2 }}>{value}</p>
      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>{label}</p>
    </div>
  )
}

interface Props {
  /** bump to re-read storage */
  refreshKey?: number
  onCleared?: () => void
}

export function StatsPanel({ refreshKey = 0, onCleared }: Props) {
  const stats = useMemo(() => getColorStats(), [refreshKey])

  if (stats.totalSessions === 0) {
    return (
      <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '18px', textAlign: 'center' }}>
        <BarChart3 size={18} color="rgba(255,255,255,0.2)" style={{ margin: '0 auto 6px' }} />
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>No sessions yet — your performance history will appear here.</p>
      </motion.div>
    )
  }

  const history = stats.ratingHistory
  const maxAbs = Math.max(1, ...history.map(h => Math.abs(h.score)), ...history.map(h => h.maxScore))
  const barW = 100 / Math.max(history.length, 1)

  return (
    <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <BarChart3 size={13} color="#67E8F9" />
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>Your Statistics</p>
        <button
          onClick={() => { clearColorSessions(); onCleared?.() }}
          title="Clear history"
          style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center' }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px' }}>
        <StatCell label="Personal Best" value={stats.personalBest} />
        <StatCell label="Average Score" value={stats.averageScore} />
        <StatCell label="Sessions" value={stats.totalSessions} />
        <StatCell label="Repetitions" value={stats.totalReps} />
        <StatCell label="Correct" value={stats.totalCorrect} />
        <StatCell label="Incorrect" value={stats.totalIncorrect} />
        <StatCell label="Missed" value={stats.totalMissed} />
        <StatCell label="Longest Perfect" value={stats.longestPerfectSequence} />
        <StatCell label="Avg Response" value={stats.avgResponseMs ? `${(stats.avgResponseMs / 1000).toFixed(2)}s` : '—'} />
      </div>

      {/* Performance trend — score per session, oldest → newest */}
      <div>
        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginBottom: '6px' }}>Performance Rating trend (last {history.length})</p>
        <svg viewBox="0 0 100 36" preserveAspectRatio="none" style={{ width: '100%', height: '56px', display: 'block' }}>
          <line x1="0" y1="30" x2="100" y2="30" stroke="rgba(255,255,255,0.12)" strokeWidth="0.4" />
          {history.map((h, i) => {
            const height = (Math.abs(h.score) / maxAbs) * 26
            const positive = h.score >= 0
            return (
              <rect
                key={h.timestamp + '-' + i}
                x={i * barW + barW * 0.15}
                y={positive ? 30 - height : 30}
                width={barW * 0.7}
                height={Math.max(height, 0.8)}
                rx={0.8}
                fill={positive ? '#67E8F9' : '#F87171'}
                opacity={0.4 + 0.6 * (i / Math.max(history.length - 1, 1))}
              />
            )
          })}
        </svg>
      </div>
    </motion.div>
  )
}
