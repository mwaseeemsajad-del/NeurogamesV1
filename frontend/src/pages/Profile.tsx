import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Pencil, Zap, Flame, Target, Clock, Gamepad2, Trophy } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import { computeStats, computeSkills } from '@/services/statsEngine'
import { getRecentSessions } from '@/services/gameStorage'
import { getAchievements, TIER_COLORS } from '@/services/achievements'
import { ROUTES } from '@/constants'

function timeAgo(ts: number): string {
  const mins = Math.floor((Date.now() - ts) / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export default function Profile() {
  const navigate = useNavigate()
  const user = useAppStore(s => s.user)
  const sessionsVersion = useAppStore(s => s.sessionsVersion)

  const stats = useMemo(() => computeStats(), [sessionsVersion])
  const skills = useMemo(() => computeSkills(), [sessionsVersion])
  const recent = useMemo(() => getRecentSessions(6), [sessionsVersion])
  const unlocked = useMemo(() =>
    getAchievements(stats)
      .filter(a => a.unlockedAt)
      .sort((a, b) => (b.unlockedAt ?? 0) - (a.unlockedAt ?? 0)),
    [stats])

  const xpPct = Math.round((stats.xpIntoLevel / stats.xpForLevel) * 100)
  const topSkills = [...skills].sort((a, b) => b.xp - a.xp).slice(0, 4)

  const STAT_GRID = [
    { icon: Zap,      label: 'Total XP',     value: stats.totalXp.toLocaleString(), color: '#F59E0B' },
    { icon: Gamepad2, label: 'Games played', value: `${stats.gamesPlayed}`,          color: '#A78BFA' },
    { icon: Target,   label: 'Avg accuracy', value: `${stats.avgAccuracy}%`,         color: '#34D399' },
    { icon: Flame,    label: 'Best streak',  value: `${stats.bestStreak} day${stats.bestStreak !== 1 ? 's' : ''}`, color: '#F97316' },
    { icon: Clock,    label: 'Time played',  value: stats.totalSeconds > 0 ? `${Math.max(1, Math.round(stats.totalSeconds / 60))}m` : '—', color: '#67E8F9' },
    { icon: Trophy,   label: 'Achievements', value: `${unlocked.length}`,            color: '#FCD34D' },
  ]

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1100px', paddingBottom: '32px' }}
    >
      {/* Identity card */}
      <motion.div variants={animations.slideUp}
        style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '26px 28px', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(167,139,250,0.04))', border: '1px solid rgba(124,58,237,0.25)', flexWrap: 'wrap' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', boxShadow: '0 0 28px rgba(124,58,237,0.4)', flexShrink: 0 }}>
          {user?.avatarEmoji ?? '👤'}
        </div>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>{user?.username ?? 'Player'}</h1>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '3px' }}>
            {user?.bio || 'No bio yet — add one in Settings.'}
          </p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', marginTop: '5px' }}>
            Training since {user ? new Date(user.createdAt).toLocaleDateString() : '—'}
          </p>
        </div>

        {/* Level */}
        <div style={{ minWidth: '190px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: '#A78BFA', fontFamily: 'var(--font-display)' }}>Level {stats.level}</span>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{stats.xpIntoLevel} / {stats.xpForLevel} XP</span>
          </div>
          <div style={{ height: '7px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${xpPct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg, #7C3AED, #A78BFA)', boxShadow: '0 0 10px rgba(124,58,237,0.6)' }} />
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => navigate(ROUTES.SETTINGS)}
          style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '11px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', cursor: 'pointer', flexShrink: 0 }}>
          <Pencil size={13} /> Edit Profile
        </motion.button>
      </motion.div>

      {/* Stat grid */}
      <motion.div variants={animations.staggerItem} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
        {STAT_GRID.map(({ icon: Icon, label, value, color }) => (
          <div key={label} style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}>
              <Icon size={13} color={color} />
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)' }}>{label}</p>
            </div>
            <p style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA', lineHeight: 1 }}>{value}</p>
          </div>
        ))}
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', alignItems: 'start' }}>
        {/* Top skills */}
        <motion.div variants={animations.slideUp} style={{ padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', marginBottom: '14px' }}>Strongest skills</p>
          {stats.gamesPlayed === 0 ? (
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.6 }}>Play games to start building skills.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {topSkills.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', width: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</span>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', color: s.color, background: `${s.color}18`, flexShrink: 0 }}>Lv {s.level}</span>
                  <span style={{ marginLeft: 'auto', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)', fontVariantNumeric: 'tabular-nums' }}>{s.xp.toLocaleString()} XP</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Latest achievements */}
        <motion.div variants={animations.slideUp} style={{ padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', marginBottom: '14px' }}>Latest achievements</p>
          {unlocked.length === 0 ? (
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.6 }}>Nothing unlocked yet — your first game unlocks one.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {unlocked.slice(0, 4).map(a => {
                const c = TIER_COLORS[a.tier]
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', background: `${c}18`, border: `1px solid ${c}30`, flexShrink: 0 }}>
                      {a.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA' }}>{a.name}</p>
                      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{a.unlockedAt ? timeAgo(a.unlockedAt) : ''}</p>
                    </div>
                    <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', padding: '2px 7px', borderRadius: '99px', color: c, background: `${c}18`, flexShrink: 0 }}>{a.tier}</span>
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent sessions */}
      <motion.div variants={animations.slideUp} style={{ padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)', marginBottom: '14px' }}>Recent games</p>
        {recent.length === 0 ? (
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.6 }}>No games yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {recent.map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA' }}>{s.gameName}</p>
                  <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', textTransform: 'capitalize' }}>{s.difficulty}</p>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 700, color: s.accuracy >= 80 ? '#34D399' : s.accuracy >= 50 ? '#F59E0B' : '#F87171' }}>{s.accuracy}%</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#F59E0B', width: '64px', textAlign: 'right' }}>+{s.xpEarned} XP</span>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', width: '80px', textAlign: 'right' }}>{timeAgo(s.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
