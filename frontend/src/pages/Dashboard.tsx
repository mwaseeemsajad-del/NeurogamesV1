import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Zap, Target, Clock, TrendingUp, Award, ChevronRight, Flame, Gamepad2, CheckCircle2 } from 'lucide-react'
import { StatCard } from '@/components/cards/StatCard'
import { SkillCard } from '@/components/cards/SkillCard'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import { computeStats, computeSkills } from '@/services/statsEngine'
import { getRecentSessions, getDailyActivity } from '@/services/gameStorage'
import { getDailyChallenges } from '@/services/dailyChallenges'
import { getAchievements } from '@/services/achievements'
import { GAMES } from '@/pages/Games'
import { GAME_GLYPHS } from '@/components/icons/GameGlyphs'
import { ROUTES } from '@/constants'

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

/* ── Right-panel card wrapper ───────────────────────────────── */
function RCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={animations.slideUp}
      style={{
        borderRadius: '14px',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-md)',
      }}
    >
      {children}
    </motion.div>
  )
}

function RCardTitle({ icon: Icon, label, color }: { icon: React.ElementType; label: string; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Icon size={14} style={{ color }} />
      <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>{label}</p>
    </div>
  )
}

/* ── Dashboard ──────────────────────────────────────────────── */
export default function Dashboard() {
  const navigate = useNavigate()
  const user = useAppStore(s => s.user)
  const sessionsVersion = useAppStore(s => s.sessionsVersion)

  const stats = useMemo(() => computeStats(), [sessionsVersion])
  const skills = useMemo(() => computeSkills(), [sessionsVersion])
  const recent = useMemo(() => getRecentSessions(4), [sessionsVersion])
  const week = useMemo(() => getDailyActivity(7), [sessionsVersion])
  const challenges = useMemo(() => getDailyChallenges(), [sessionsVersion])
  const nextAchievements = useMemo(() =>
    getAchievements(stats)
      .filter(a => !a.unlockedAt)
      .sort((a, b) => b.current / b.target - a.current / a.target)
      .slice(0, 3),
    [stats])

  const maxWeekXp = Math.max(...week.map(d => d.xp), 1)
  const todayKey = new Date().toISOString().slice(0, 10)

  // recommend games that train the weakest skills first
  const recommended = useMemo(() => {
    const weakest = [...skills].sort((a, b) => a.xp - b.xp).map(s => s.id)
    return [...GAMES]
      .filter(g => g.route)
      .sort((a, b) => {
        const rank = (g: typeof a) => Math.min(...g.skills.map(s => {
          const i = weakest.indexOf(s)
          return i === -1 ? 99 : i
        }))
        return rank(a) - rank(b)
      })
      .slice(0, 4)
  }, [skills])

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1500px', paddingBottom: '32px' }}
    >

      {/* Welcome row */}
      <motion.div
        variants={animations.slideUp}
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}
      >
        <div>
          <h1 style={{
            fontSize: '1.75rem', fontWeight: 800,
            fontFamily: 'var(--font-display)',
            color: 'var(--text)',
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          }}>
            {greeting()},{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--purple-light), var(--purple-mid))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {user?.username ?? 'Player'}
            </span>{' '}
            👋
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '6px' }}>
            {stats.currentStreak > 0 ? (
              <>You're on a <span style={{ color: 'var(--gold)', fontWeight: 700 }}>{stats.currentStreak}-day streak</span>{stats.playedToday ? ' — keep it going!' : ' — play today to keep it alive!'}</>
            ) : (
              <>Play a game today to start a streak.</>
            )}
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate(ROUTES.GAMES)}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '9px 18px',
            borderRadius: '10px',
            fontSize: '13px', fontWeight: 700, color: 'white',
            background: 'linear-gradient(135deg, var(--purple), var(--purple-mid))',
            boxShadow: '0 0 18px rgba(124,58,237,0.3)',
            border: 'none', cursor: 'pointer', flexShrink: 0,
          }}
        >
          <Gamepad2 size={14} />
          Play Now
        </motion.button>
      </motion.div>

      {/* ── Stat cards — all real ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
        <StatCard label="Level"        value={stats.level}        icon={Zap}    accent="#A78BFA" change={stats.xpIntoLevel} changeLabel={`/ ${stats.xpForLevel} XP to next`} />
        <StatCard label="Day Streak"   value={stats.currentStreak} unit={stats.currentStreak === 1 ? 'day' : 'days'} icon={Flame} accent="#F59E0B" change={stats.bestStreak} changeLabel="best ever" />
        <StatCard label="Total XP"     value={stats.totalXp >= 1000 ? `${(stats.totalXp / 1000).toFixed(1)}k` : stats.totalXp} icon={TrendingUp} accent="#67E8F9" change={stats.todayXp} changeLabel="today" />
        <StatCard label="Games Played" value={stats.gamesPlayed}  icon={Target} accent="#6EE7B7" change={stats.todaySessions} changeLabel="today" />
      </div>

      {/* ── Main grid: skills + right panel ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>

        {/* Skills — real per-skill XP */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
              Skill Tree
            </h2>
          </div>
          <motion.div
            variants={animations.staggerContainer}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}
          >
            {skills.map((s) => <SkillCard key={s.id} skill={s} />)}
          </motion.div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Daily Challenges — real progress from today's sessions */}
          <RCard>
            <RCardTitle icon={Zap} label="Daily Challenges" color="#A78BFA" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {challenges.map(c => (
                <div key={c.id}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
                      <span style={{ fontSize: '14px' }}>{c.icon}</span>
                      <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={c.description}>{c.title}</p>
                      {c.completed && <CheckCircle2 size={12} color="#34D399" style={{ flexShrink: 0 }} />}
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: c.completed ? '#34D399' : 'var(--text-3)', flexShrink: 0 }}>
                      {c.current}/{c.target}
                    </span>
                  </div>
                  <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(c.current / c.target) * 100}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      style={{ height: '100%', borderRadius: '99px', background: c.completed ? '#34D399' : '#A78BFA', boxShadow: `0 0 8px ${c.completed ? '#34D39970' : '#A78BFA70'}` }}
                    />
                  </div>
                  <p style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '4px' }}>{c.description}</p>
                </div>
              ))}
            </div>
          </RCard>

          {/* Weekly Progress — real */}
          <RCard>
            <RCardTitle icon={TrendingUp} label="Weekly Progress" color="#6EE7B7" />

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '80px' }}>
              {week.map(({ date, label, xp }, i) => {
                const isToday = date === todayKey
                return (
                  <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', height: '100%', justifyContent: 'flex-end' }} title={`${xp} XP`}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${xp > 0 ? Math.max(8, (xp / maxWeekXp) * 100) : 4}%` }}
                      transition={{ duration: 0.45, delay: i * 0.05, ease: 'easeOut' }}
                      style={{
                        width: '100%',
                        borderRadius: '4px',
                        background: isToday
                          ? 'linear-gradient(to top, var(--purple), var(--purple-light))'
                          : xp > 0 ? 'rgba(167,139,250,0.35)' : 'rgba(255,255,255,0.08)',
                        boxShadow: isToday ? '0 0 12px rgba(124,58,237,0.5)' : undefined,
                      }}
                    />
                    <span style={{
                      fontSize: '9px', fontWeight: 600,
                      color: isToday ? 'var(--purple-light)' : 'var(--text-3)',
                    }}>{label.slice(0, 2)}</span>
                  </div>
                )
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
              <div>
                <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '4px' }}>This week</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>{stats.weekXp.toLocaleString()} XP</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '4px' }}>Today</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: '#6EE7B7', fontFamily: 'var(--font-display)', lineHeight: 1 }}>{stats.todayXp.toLocaleString()} XP</p>
              </div>
            </div>
          </RCard>

          {/* Recent Activity — real sessions only */}
          <RCard>
            <RCardTitle icon={Clock} label="Recent Activity" color="#67E8F9" />
            {recent.length === 0 ? (
              <p style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.6 }}>
                No games played yet. Your latest sessions will appear here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recent.map(s => (
                  <motion.div
                    key={s.id}
                    variants={animations.staggerItem}
                    style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                  >
                    <div style={{
                      width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px',
                      background: 'rgba(129,140,248,0.09)',
                      border: '1px solid rgba(129,140,248,0.16)',
                    }}>
                      🎮
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.gameName}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>{s.accuracy}% accuracy</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: '12px', fontWeight: 700, color: '#F59E0B' }}>+{s.xpEarned} XP</p>
                      <p style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>{formatRelativeTime(s.timestamp)}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </RCard>

          {/* Next Achievements — real progress */}
          <RCard>
            <RCardTitle icon={Award} label="Next Achievements" color="#F59E0B" />
            {nextAchievements.length === 0 ? (
              <p style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1.6 }}>
                All achievements unlocked. Incredible.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {nextAchievements.map(a => {
                  const pct = Math.round((a.current / a.target) * 100)
                  return (
                    <div key={a.id}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <span style={{ fontSize: '14px' }}>{a.icon}</span>
                          <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }} title={a.description}>{a.name}</p>
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#F59E0B' }}>{pct}%</span>
                      </div>
                      <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                          style={{
                            height: '100%', borderRadius: '99px',
                            background: '#F59E0B',
                            boxShadow: '0 0 8px #F59E0B70',
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </RCard>

        </div>
      </div>

      {/* ── Recommended Games — weakest skills first ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
            Recommended for You
          </h2>
          <button
            onClick={() => navigate(ROUTES.GAMES)}
            style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 500, color: 'var(--purple-light)', background: 'none', border: 'none', cursor: 'pointer' }}>
            Browse all <ChevronRight size={13} />
          </button>
        </div>
        <motion.div
          variants={animations.staggerContainer}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}
        >
          {recommended.map(g => {
            const Glyph = GAME_GLYPHS[g.id]
            return (
            <motion.button
              key={g.id}
              variants={animations.staggerItem}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => g.route && navigate(g.route)}
              style={{
                borderRadius: '14px', overflow: 'hidden', cursor: 'pointer', textAlign: 'left',
                background: 'var(--bg-card)', border: '1px solid var(--border-md)', padding: 0,
              }}
            >
              <div style={{
                height: '90px', position: 'relative',
                background: `linear-gradient(165deg, ${g.gradFrom} 0%, #0A0A11 88%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(255,255,255,0.88)',
              }}>
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, ${g.accent}20 0%, transparent 62%)` }} />
                <div style={{ position: 'relative', display: 'flex' }}>
                  {Glyph && <Glyph size={40} accent={g.accent} />}
                </div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: `linear-gradient(90deg, transparent, ${g.accent}70, transparent)` }} />
              </div>
              <div style={{ padding: '12px 14px' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>{g.name}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-3)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5 }}>
                  {g.description}
                </p>
              </div>
            </motion.button>
            )
          })}
        </motion.div>
      </div>

    </motion.div>
  )
}
