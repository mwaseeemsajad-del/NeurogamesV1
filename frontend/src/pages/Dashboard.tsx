import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Brain, Zap, Target, Clock, TrendingUp, Award, ChevronRight, Activity } from 'lucide-react'
import { StatCard } from '@/components/cards/StatCard'
import { SkillCard } from '@/components/cards/SkillCard'
import { GameCard } from '@/components/cards/GameCard'
import { animations } from '@/styles/animations'
import type { Skill, Game } from '@/types'
import { getRecentSessions, getTotalXP, getGamesPlayed } from '@/services/gameStorage'

/* ── Mock data ─────────────────────────────────────────────── */
const SKILLS: Skill[] = [
  { id: 'memory',     name: 'Memory',              level: 8,  xp: 3200, xpToNext: 800,  color: '#818CF8' },
  { id: 'focus',      name: 'Focus',               level: 6,  xp: 2100, xpToNext: 900,  color: '#67E8F9' },
  { id: 'logic',      name: 'Logic',               level: 10, xp: 4800, xpToNext: 200,  color: '#6EE7B7' },
  { id: 'reaction',   name: 'Reaction Speed',      level: 5,  xp: 1500, xpToNext: 500,  color: '#FCA5A5' },
  { id: 'pattern',    name: 'Pattern Recognition', level: 7,  xp: 2900, xpToNext: 1100, color: '#F9A8D4' },
  { id: 'creativity', name: 'Creativity',          level: 4,  xp: 900,  xpToNext: 1100, color: '#FCD34D' },
  { id: 'problem',    name: 'Problem Solving',     level: 9,  xp: 3800, xpToNext: 200,  color: '#C4B5FD' },
  { id: 'learning',   name: 'Learning Speed',      level: 6,  xp: 2300, xpToNext: 700,  color: '#5EEAD4' },
]

const GAMES: Game[] = [
  { id: '1', name: 'Pattern Matrix',  description: 'Identify and complete complex visual patterns under time pressure.', thumbnail: '', skills: ['pattern','logic'],    difficulty: 'medium', duration: 180, isPremium: false, tags: [] },
  { id: '2', name: 'Memory Palace',   description: 'Remember sequences of cards and recreate them from memory.',         thumbnail: '', skills: ['memory','focus'],    difficulty: 'hard',   duration: 240, isPremium: false, tags: [] },
  { id: '3', name: 'Neural Rush',     description: 'React to stimuli and make split-second decisions to score.',         thumbnail: '', skills: ['reaction','focus'],  difficulty: 'easy',   duration: 120, isPremium: false, tags: [] },
  { id: '4', name: 'Quantum Logic',   description: 'Solve advanced logic puzzles designed by neuroscientists.',          thumbnail: '', skills: ['logic','problem'],   difficulty: 'expert', duration: 600, isPremium: true,  tags: [] },
]

const ACTIVITY = [
  { label: 'Pattern Matrix', pts: 8240,  xp: 120, time: '2h ago',    color: '#818CF8' },
  { label: 'Memory Palace',  pts: 6100,  xp: 95,  time: '5h ago',    color: '#67E8F9' },
  { label: 'Neural Rush',    pts: 12500, xp: 180, time: 'Yesterday', color: '#FCA5A5' },
]

const WEEK = [
  { d: 'Mon', v: 38 }, { d: 'Tue', v: 62 }, { d: 'Wed', v: 52 },
  { d: 'Thu', v: 84, today: true }, { d: 'Fri', v: 90 }, { d: 'Sat', v: 68 }, { d: 'Sun', v: 40 },
]

const ACHV = [
  { name: 'Memory Master', pct: 75,  color: '#F59E0B' },
  { name: '7-Day Streak',  pct: 100, color: '#A78BFA' },
  { name: 'Logic Wizard',  pct: 42,  color: '#818CF8' },
]

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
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
  const storedSessions = useMemo(() => getRecentSessions(3), [])
  const totalXp = useMemo(() => getTotalXP(), [])
  const gamesPlayed = useMemo(() => getGamesPlayed(), [])

  const recentActivity = storedSessions.length > 0
    ? storedSessions.map(s => ({
        label: s.gameName,
        pts: s.score,
        xp: s.xpEarned,
        time: formatRelativeTime(s.timestamp),
        color: '#818CF8',
      }))
    : ACTIVITY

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
            Good morning,{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--purple-light), var(--purple-mid))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              Edu
            </span>{' '}
            👋
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-2)', marginTop: '6px' }}>
            You're on a{' '}
            <span style={{ color: 'var(--gold)', fontWeight: 700 }}>7-day streak</span>
            {' '}— keep it going!
          </p>
        </div>

        {/* Daily Challenge — compact */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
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
          <Zap size={14} />
          Daily Challenge
        </motion.button>
      </motion.div>

      {/* ── Stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
        <StatCard label="Brain Age"   value={24}           unit="yrs"      change={-1.2} changeLabel="this week" icon={Brain}    accent="#A78BFA" />
        <StatCard label="Brain Score" value="8,420"                         change={+340} changeLabel="this week" icon={Activity}  accent="#67E8F9" />
        <StatCard label="Total XP"    value={totalXp > 0 ? `${(totalXp / 1000).toFixed(1)}k` : '0'} change={storedSessions.reduce((s, x) => s + x.xpEarned, 0)} changeLabel="recent" icon={Zap} accent="#F59E0B" iconBg="rgba(245,158,11,0.12)" />
        <StatCard label="Games Played" value={gamesPlayed > 0 ? gamesPlayed : 0} change={storedSessions.length} changeLabel="recent" icon={Target} accent="#6EE7B7" />
      </div>

      {/* ── Main grid: skills + right panel ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>

        {/* Skills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
              Skill Tree
            </h2>
            <button style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 500, color: 'var(--purple-light)', background: 'none', border: 'none', cursor: 'pointer' }}>
              View all <ChevronRight size={13} />
            </button>
          </div>
          <motion.div
            variants={animations.staggerContainer}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}
          >
            {SKILLS.map((s) => <SkillCard key={s.id} skill={s} />)}
          </motion.div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Weekly Progress */}
          <RCard>
            <RCardTitle icon={TrendingUp} label="Weekly Progress" color="#6EE7B7" />

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '80px' }}>
              {WEEK.map(({ d, v, today }, i) => (
                <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${v}%` }}
                    transition={{ duration: 0.45, delay: i * 0.05, ease: 'easeOut' }}
                    style={{
                      width: '100%',
                      borderRadius: '4px',
                      background: today
                        ? 'linear-gradient(to top, var(--purple), var(--purple-light))'
                        : 'rgba(255,255,255,0.08)',
                      boxShadow: today ? '0 0 12px rgba(124,58,237,0.5)' : undefined,
                    }}
                  />
                  <span style={{
                    fontSize: '9px', fontWeight: 600,
                    color: today ? 'var(--purple-light)' : 'var(--text-3)',
                  }}>{d}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
              <div>
                <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '4px' }}>This week</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>2,840 XP</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: '4px' }}>Goal</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: '#6EE7B7', fontFamily: 'var(--font-display)', lineHeight: 1 }}>3,500 XP</p>
              </div>
            </div>
          </RCard>

          {/* Recent Activity */}
          <RCard>
            <RCardTitle icon={Clock} label="Recent Activity" color="#67E8F9" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentActivity.map((item, i) => (
                <motion.div
                  key={i}
                  variants={animations.staggerItem}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px',
                    background: `${item.color}16`,
                    border: `1px solid ${item.color}28`,
                  }}>
                    🎮
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '1px' }}>{item.pts.toLocaleString()} pts</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: '12px', fontWeight: 700, color: '#F59E0B' }}>+{item.xp} XP</p>
                    <p style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>{item.time}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </RCard>

          {/* Achievements */}
          <RCard>
            <RCardTitle icon={Award} label="Next Achievements" color="#F59E0B" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {ACHV.map((a) => (
                <div key={a.name}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '7px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <span style={{ fontSize: '14px' }}>🏆</span>
                      <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>{a.name}</p>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: a.color }}>{a.pct}%</span>
                  </div>
                  <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${a.pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
                      style={{
                        height: '100%', borderRadius: '99px',
                        background: a.color,
                        boxShadow: `0 0 8px ${a.color}70`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </RCard>

        </div>
      </div>

      {/* ── Recommended Games ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-display)' }}>
            Recommended for You
          </h2>
          <button style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 500, color: 'var(--purple-light)', background: 'none', border: 'none', cursor: 'pointer' }}>
            Browse all <ChevronRight size={13} />
          </button>
        </div>
        <motion.div
          variants={animations.staggerContainer}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}
        >
          {GAMES.map((g) => <GameCard key={g.id} game={g} />)}
        </motion.div>
      </div>

    </motion.div>
  )
}
