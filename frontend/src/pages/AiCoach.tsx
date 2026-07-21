import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Bot, Brain, TrendingUp, Target, Zap, ChevronRight, Lock } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { useAppStore } from '@/store/useAppStore'
import { computeStats, computeSkills } from '@/services/statsEngine'
import { getDailyActivity } from '@/services/gameStorage'

// example plan shown behind the Pro lock — clearly a preview, not user data
const PLAN = [
  { time: '08:00', game: 'Color Pattern Master', skill: 'Memory',  duration: '3 min', color: '#818CF8' },
  { time: '08:05', game: 'Number Sequence',       skill: 'Focus',   duration: '4 min', color: '#67E8F9' },
  { time: '12:00', game: 'Neural Rush',           skill: 'Reaction',duration: '3 min', color: '#FCA5A5' },
  { time: '20:00', game: 'Focus Flow',            skill: 'Focus',   duration: '5 min', color: '#67E8F9' },
]

export default function AiCoach() {
  const navigate = useNavigate()
  const sessionsVersion = useAppStore(s => s.sessionsVersion)
  const stats = useMemo(() => computeStats(), [sessionsVersion])
  const skills = useMemo(() => computeSkills(), [sessionsVersion])
  const week = useMemo(() => getDailyActivity(7), [sessionsVersion])
  const maxWeekXp = Math.max(...week.map(d => d.xp), 1)

  const trained = skills.filter(s => s.xp > 0)
  const strongest = trained.length ? trained.reduce((a, b) => (b.xp > a.xp ? b : a)) : null
  const weakest = trained.length > 1 ? trained.reduce((a, b) => (b.xp < a.xp ? b : a)) : null

  const INSIGHTS = [
    { label: 'Strongest skill', value: strongest?.name ?? '—', sub: strongest ? `${strongest.xp.toLocaleString()} XP earned` : 'Play games to find out', color: strongest?.color ?? '#818CF8', icon: Brain },
    { label: 'Needs work',      value: weakest?.name ?? '—',   sub: weakest ? `${weakest.xp.toLocaleString()} XP earned` : 'Not enough data yet',   color: weakest?.color ?? '#FCA5A5',   icon: Target },
    { label: 'XP today',        value: `${stats.todayXp}`,      sub: `${stats.todaySessions} session${stats.todaySessions !== 1 ? 's' : ''} today`, color: '#67E8F9', icon: Zap },
    { label: 'Training streak', value: `${stats.currentStreak} day${stats.currentStreak !== 1 ? 's' : ''}`, sub: `Best: ${stats.bestStreak} days`, color: '#FCD34D', icon: TrendingUp },
  ]

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1000px', paddingBottom: '32px' }}
    >
      {/* Header */}
      <motion.div variants={animations.slideUp} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>AI Brain Coach</h1>
            <span style={{ fontSize: '10px', fontWeight: 800, padding: '3px 9px', borderRadius: '99px', color: '#F59E0B', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>PRO</span>
          </div>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)' }}>Personalised training powered by AI</p>
        </div>
      </motion.div>

      {/* Pro upsell banner */}
      <motion.div
        variants={animations.slideUp}
        style={{ borderRadius: '18px', overflow: 'hidden', background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(124,58,237,0.1))', border: '1px solid rgba(245,158,11,0.22)', padding: '24px 28px', display: 'flex', alignItems: 'center', gap: '20px' }}
      >
        <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(245,158,11,0.3), rgba(124,58,237,0.3))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Bot size={26} color="#F59E0B" />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '15px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>Unlock your personalised AI coach</p>
          <p style={{ fontSize: '12px', lineHeight: 1.6, color: 'rgba(255,255,255,0.45)' }}>Below is a preview. Upgrade to Pro to get live daily training plans, weakness analysis, and weekly brain reports.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={() => navigate(ROUTES.SUBSCRIPTION)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', borderRadius: '11px', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #D97706, #F59E0B)', boxShadow: '0 0 20px rgba(245,158,11,0.35)', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          Upgrade to Pro <ChevronRight size={14} />
        </motion.button>
      </motion.div>

      {/* Insight cards */}
      <motion.div
        variants={animations.staggerContainer}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}
      >
        {INSIGHTS.map(({ label, value, sub, color, icon: Icon }) => (
          <motion.div
            key={label}
            variants={animations.staggerItem}
            style={{ padding: '16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <Icon size={13} color={color} />
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)' }}>{label}</p>
            </div>
            <p style={{ fontSize: '18px', fontWeight: 900, fontFamily: 'var(--font-display)', color, marginBottom: '3px', lineHeight: 1 }}>{value}</p>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{sub}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Today's plan */}
      <motion.div variants={animations.slideUp} style={{ borderRadius: '18px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Brain size={15} color="#A78BFA" />
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA' }}>Example Training Plan</p>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>
            <Lock size={11} /> Unlocks with Pro
          </span>
        </div>
        {PLAN.map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 20px', borderBottom: i < PLAN.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', opacity: 0.55 }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.28)', width: '42px', flexShrink: 0 }}>{item.time}</span>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, background: item.color, boxShadow: `0 0 6px ${item.color}70` }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA' }}>{item.game}</p>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)', marginTop: '2px' }}>Focus: {item.skill} · {item.duration}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Weekly report preview */}
      <motion.div variants={animations.slideUp} style={{ borderRadius: '18px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <TrendingUp size={14} color="#67E8F9" />
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA' }}>Weekly Brain Report</p>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>
            <Lock size={11} /> Pro only
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
          {week.map(d => {
            const h = d.xp > 0 ? Math.max(8, (d.xp / maxWeekXp) * 100) : 0
            return (
              <div key={d.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }} title={`${d.xp} XP`}>
                <div style={{ width: '100%', height: '80px', borderRadius: '6px', background: 'rgba(255,255,255,0.04)', position: 'relative', overflow: 'hidden' }}>
                  {h > 0 && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${h}%`, background: `linear-gradient(to top, #7C3AED, #A78BFA)`, borderRadius: '6px', opacity: 0.7 }} />}
                </div>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', fontWeight: 600 }}>{d.label.slice(0, 2)}</span>
              </div>
            )
          })}
        </div>
        <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '10px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
            <span style={{ color: '#A78BFA', fontWeight: 700 }}>This week: </span>
            {stats.weekXp > 0
              ? `${stats.weekXp.toLocaleString()} XP earned across ${stats.gamesPlayed > 0 ? 'your sessions' : 'no sessions'}. Personalised AI insights unlock with Pro.`
              : 'No sessions in the last 7 days. Play a few games and this chart fills with your real activity.'}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
