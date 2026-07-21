import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Gamepad2, Zap, Target, Clock, Trash2, Play } from 'lucide-react'
import { animations } from '@/styles/animations'
import { SKILL_META } from '@/constants'
import type { SkillId } from '@/types'
import {
  getSessions, getGameBreakdown, getDailyActivity, getSkillXP, getAccuracyTrend,
  clearSessions,
} from '@/services/gameStorage'

const TEXT = {
  primary: '#FAFAFA',
  secondary: 'rgba(255,255,255,0.6)',
  muted: 'rgba(255,255,255,0.35)',
  faint: 'rgba(255,255,255,0.22)',
}
const SURFACE = '#09090F'
const CARD = { borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' } as const
const ACTIVITY_HUE = '#A78BFA'
const TREND_HUE = '#67E8F9'

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: TEXT.muted, marginBottom: '14px' }}>
      {children}
    </p>
  )
}

export default function Analytics() {
  const navigate = useNavigate()
  const [refreshKey, setRefreshKey] = useState(0)

  const data = useMemo(() => {
    const sessions = getSessions()
    const totalXp = sessions.reduce((sum, s) => sum + s.xpEarned, 0)
    const avgAccuracy = sessions.length ? Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length) : 0
    const totalSeconds = sessions.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0)
    return {
      sessions,
      totalXp,
      avgAccuracy,
      totalSeconds,
      breakdown: getGameBreakdown(),
      daily: getDailyActivity(14),
      skillXp: getSkillXP(),
      trend: getAccuracyTrend(20),
    }
    // refreshKey intentionally re-reads localStorage after clearing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey])

  function handleClear() {
    if (window.confirm('Delete all locally recorded session data? This cannot be undone.')) {
      clearSessions()
      setRefreshKey(k => k + 1)
    }
  }

  /* ── Empty state ── */
  if (data.sessions.length === 0) {
    return (
      <motion.div variants={animations.slideUp} initial="initial" animate="animate"
        style={{ maxWidth: '1200px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: TEXT.primary, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Analytics</h1>
        <p style={{ fontSize: '13px', color: TEXT.muted, marginTop: '4px' }}>Recorded locally from your play sessions</p>

        <div style={{ ...CARD, marginTop: '32px', padding: '64px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '44px' }}>📊</div>
          <div>
            <p style={{ fontSize: '16px', fontWeight: 700, color: TEXT.primary, marginBottom: '6px' }}>No data yet</p>
            <p style={{ fontSize: '13px', color: TEXT.muted, maxWidth: '340px', lineHeight: 1.6 }}>
              Play a few games and your performance — XP, accuracy, skills trained — will show up here automatically.
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/games')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 28px', borderRadius: '12px', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #6D28D9, #7C3AED)', boxShadow: '0 0 20px rgba(124,58,237,0.3)', border: 'none', cursor: 'pointer' }}>
            <Play size={15} /> Browse Games
          </motion.button>
        </div>
      </motion.div>
    )
  }

  const maxDailyXp = Math.max(...data.daily.map(d => d.xp), 1)
  const maxDayIndex = data.daily.reduce((mi, d, i) => (d.xp > data.daily[mi].xp ? i : mi), 0)
  const skillEntries = (Object.entries(data.skillXp) as [string, number][])
    .sort((a, b) => b[1] - a[1])
  const maxSkillXp = Math.max(...skillEntries.map(([, xp]) => xp), 1)

  const STAT_TILES = [
    { icon: Gamepad2, label: 'Games played', value: data.sessions.length.toLocaleString(), color: '#A78BFA' },
    { icon: Zap,      label: 'Total XP',     value: compact(data.totalXp),                 color: '#F59E0B' },
    { icon: Target,   label: 'Avg accuracy', value: `${data.avgAccuracy}%`,                color: '#34D399' },
    { icon: Clock,    label: 'Time played',  value: data.totalSeconds > 0 ? `${Math.max(1, Math.round(data.totalSeconds / 60))}m` : '—', color: '#67E8F9' },
  ]

  /* Accuracy trend geometry (SVG viewBox units) */
  const VB_W = 600, VB_H = 160, PAD_X = 8, PAD_TOP = 14, PAD_BOT = 18
  const plotH = VB_H - PAD_TOP - PAD_BOT
  const trendPts = data.trend.map((t, i) => ({
    x: data.trend.length === 1 ? VB_W / 2 : PAD_X + (i / (data.trend.length - 1)) * (VB_W - PAD_X * 2),
    y: PAD_TOP + (1 - t.accuracy / 100) * plotH,
    ...t,
  }))
  const linePath = trendPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')

  return (
    <motion.div variants={animations.staggerContainer} initial="initial" animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1200px', paddingBottom: '32px' }}>

      {/* Header */}
      <motion.div variants={animations.slideUp} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: TEXT.primary, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Analytics</h1>
          <p style={{ fontSize: '13px', color: TEXT.muted, marginTop: '4px' }}>Recorded locally from your play sessions</p>
        </div>
        <button onClick={handleClear}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 600, color: 'rgba(248,113,113,0.8)', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.15)', cursor: 'pointer' }}>
          <Trash2 size={13} /> Clear data
        </button>
      </motion.div>

      {/* Stat tiles */}
      <motion.div variants={animations.staggerItem} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
        {STAT_TILES.map(({ icon: Icon, label, value, color }) => (
          <div key={label} style={{ ...CARD, padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Icon size={14} color={color} />
              <p style={{ fontSize: '11px', fontWeight: 600, color: TEXT.muted }}>{label}</p>
            </div>
            <p style={{ fontSize: '28px', fontWeight: 700, color: TEXT.primary, fontFamily: 'var(--font-display)', lineHeight: 1 }}>{value}</p>
          </div>
        ))}
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {/* Daily activity — XP per day, single series */}
        <motion.div variants={animations.staggerItem} style={{ ...CARD, padding: '20px' }}>
          <SectionTitle>Daily activity — XP earned, last 14 days</SectionTitle>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '140px' }}>
            {data.daily.map((d, i) => {
              const h = d.xp > 0 ? Math.max(6, (d.xp / maxDailyXp) * 116) : 2
              return (
                <div key={d.date} title={`${d.date} · ${d.sessions} session${d.sessions !== 1 ? 's' : ''} · ${d.xp} XP`}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', height: '100%', cursor: 'default' }}>
                  {i === maxDayIndex && d.xp > 0 && (
                    <span style={{ fontSize: '10px', fontWeight: 700, color: TEXT.secondary }}>{compact(d.xp)}</span>
                  )}
                  <div style={{
                    width: '100%', maxWidth: '24px', height: `${h}px`,
                    background: d.xp > 0 ? ACTIVITY_HUE : 'rgba(255,255,255,0.06)',
                    borderRadius: '4px 4px 0 0',
                  }} />
                  <span style={{ fontSize: '9px', color: TEXT.faint }}>{d.label.slice(0, 2)}</span>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Accuracy trend — last sessions, single series line */}
        <motion.div variants={animations.staggerItem} style={{ ...CARD, padding: '20px' }}>
          <SectionTitle>Accuracy trend — last {data.trend.length} session{data.trend.length !== 1 ? 's' : ''}</SectionTitle>
          <div style={{ position: 'relative' }}>
            <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Accuracy per session, oldest to newest">
              {/* hairline gridlines at 0 / 50 / 100 */}
              {[0, 50, 100].map(v => {
                const y = PAD_TOP + (1 - v / 100) * plotH
                return (
                  <g key={v}>
                    <line x1={PAD_X} x2={VB_W - PAD_X} y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                    <text x={PAD_X} y={y - 4} fontSize="10" fill={TEXT.faint}>{v}%</text>
                  </g>
                )
              })}
              {trendPts.length > 1 && (
                <path d={linePath} fill="none" stroke={TREND_HUE} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              )}
              {trendPts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="4" fill={TREND_HUE} stroke={SURFACE} strokeWidth="2">
                  <title>{`${p.gameName} · ${p.accuracy}% · ${timeAgo(p.timestamp)}`}</title>
                </circle>
              ))}
              {/* endpoint label only */}
              {trendPts.length > 0 && (
                <text
                  x={Math.min(trendPts[trendPts.length - 1].x, VB_W - 40)}
                  y={Math.max(trendPts[trendPts.length - 1].y - 10, 12)}
                  fontSize="12" fontWeight="700" fill={TEXT.secondary} textAnchor="middle">
                  {trendPts[trendPts.length - 1].accuracy}%
                </text>
              )}
            </svg>
          </div>
        </motion.div>
      </div>

      {/* Skill XP — entity-colored bars, each row direct-labeled */}
      <motion.div variants={animations.staggerItem} style={{ ...CARD, padding: '20px' }}>
        <SectionTitle>XP by skill</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {skillEntries.map(([skill, xp]) => {
            const meta = SKILL_META[skill as SkillId]
            const color = meta?.color ?? '#818CF8'
            const name = meta?.name ?? skill
            return (
              <div key={skill} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '140px', flexShrink: 0 }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: TEXT.secondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</span>
                </span>
                <div style={{ flex: 1, height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(xp / maxSkillXp) * 100}%` }} transition={{ duration: 0.7, ease: 'easeOut' }}
                    style={{ height: '100%', background: color, borderRadius: '99px' }} />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: TEXT.secondary, width: '64px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{xp.toLocaleString()} XP</span>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Per-game breakdown table */}
      <motion.div variants={animations.staggerItem} style={{ ...CARD, padding: '20px', overflowX: 'auto' }}>
        <SectionTitle>Game breakdown</SectionTitle>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '520px' }}>
          <thead>
            <tr>
              {['Game', 'Plays', 'Best score', 'Avg accuracy', 'XP earned', 'Last played'].map((h, i) => (
                <th key={h} style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: TEXT.faint, textAlign: i === 0 ? 'left' : 'right', padding: '0 8px 10px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.breakdown.map(g => (
              <tr key={g.gameId}>
                <td style={{ fontSize: '13px', fontWeight: 600, color: TEXT.primary, padding: '10px 8px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{g.gameName}</td>
                <td style={{ fontSize: '13px', color: TEXT.secondary, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)', fontVariantNumeric: 'tabular-nums' }}>{g.plays}</td>
                <td style={{ fontSize: '13px', color: TEXT.secondary, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)', fontVariantNumeric: 'tabular-nums' }}>{g.bestScore.toLocaleString()}</td>
                <td style={{ fontSize: '13px', color: TEXT.secondary, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)', fontVariantNumeric: 'tabular-nums' }}>{g.avgAccuracy}%</td>
                <td style={{ fontSize: '13px', color: TEXT.secondary, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)', fontVariantNumeric: 'tabular-nums' }}>{compact(g.totalXp)}</td>
                <td style={{ fontSize: '12px', color: TEXT.muted, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{timeAgo(g.lastPlayed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Recent sessions */}
      <motion.div variants={animations.staggerItem} style={{ ...CARD, padding: '20px' }}>
        <SectionTitle>Recent sessions</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {data.sessions.slice(0, 8).map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: TEXT.primary }}>{s.gameName}</p>
                <p style={{ fontSize: '11px', color: TEXT.faint, textTransform: 'capitalize' }}>
                  {s.difficulty}{s.mistakes !== undefined ? ` · ${s.mistakes} mistake${s.mistakes !== 1 ? 's' : ''}` : ''}
                </p>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: s.accuracy >= 80 ? '#34D399' : s.accuracy >= 50 ? '#F59E0B' : '#F87171', fontVariantNumeric: 'tabular-nums' }}>{s.accuracy}%</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#F59E0B', width: '64px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>+{s.xpEarned} XP</span>
              <span style={{ fontSize: '11px', color: TEXT.faint, width: '72px', textAlign: 'right' }}>{timeAgo(s.timestamp)}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
