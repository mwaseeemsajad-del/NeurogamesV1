import { motion } from 'framer-motion'
import { UserPlus, Trophy, Activity, Search } from 'lucide-react'
import { animations } from '@/styles/animations'

const MOCK_FRIENDS = [
  { name: 'Alex Chen',    level: 24, brainAge: 22, score: 142800, avatar: '🧠', online: true  },
  { name: 'Sara Kim',     level: 19, brainAge: 25, score: 98400,  avatar: '⚡', online: true  },
  { name: 'Jamal Torres', level: 31, brainAge: 20, score: 201000, avatar: '🔮', online: false },
  { name: 'Priya Nair',   level: 15, brainAge: 28, score: 74200,  avatar: '🌟', online: false },
]

const MOCK_FEED = [
  { user: 'Alex Chen',    avatar: '🧠', action: 'unlocked',   subject: 'Diamond Streak achievement',    time: '2m ago',  color: '#FCD34D' },
  { user: 'Sara Kim',     avatar: '⚡', action: 'reached',    subject: 'Level 19',                      time: '18m ago', color: '#A78BFA' },
  { user: 'Jamal Torres', avatar: '🔮', action: 'set a PR on', subject: 'Color Pattern Master (94%)',   time: '1h ago',  color: '#67E8F9' },
  { user: 'Priya Nair',   avatar: '🌟', action: 'completed',  subject: '14-day streak',                 time: '3h ago',  color: '#34D399' },
]

export default function Social() {
  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px', paddingBottom: '32px' }}
    >
      {/* Header */}
      <motion.div variants={animations.slideUp} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Social</h1>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>Friends, rankings, and activity</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />
            <input placeholder="Find friends..." style={{ padding: '8px 14px 8px 32px', borderRadius: '9px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', outline: 'none', width: '180px' }} />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#6D28D9,#7C3AED)', border: 'none', cursor: 'pointer' }}
          >
            <UserPlus size={13} /> Add Friend
          </motion.button>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px', alignItems: 'start' }}>
        {/* Friends list */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <motion.p variants={animations.slideUp} style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '4px' }}>
            Friends · {MOCK_FRIENDS.length}
          </motion.p>
          {MOCK_FRIENDS.map(f => (
            <motion.div
              key={f.name}
              variants={animations.staggerItem}
              whileHover={{ x: 4 }}
              style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', cursor: 'pointer' }}
            >
              <div style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                {f.avatar}
                <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '10px', height: '10px', borderRadius: '50%', background: f.online ? '#34D399' : 'rgba(255,255,255,0.15)', border: '2px solid #111117' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA', marginBottom: '2px' }}>{f.name}</p>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Level {f.level} · Brain Age {f.brainAge}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#A78BFA' }}>{f.score.toLocaleString()}</p>
                <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)' }}>XP</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={e => e.stopPropagation()}
                style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, color: '#818CF8', background: 'rgba(129,140,248,0.1)', border: '1px solid rgba(129,140,248,0.2)', cursor: 'pointer' }}
              >
                Compare
              </motion.button>
            </motion.div>
          ))}

          {/* Friends leaderboard */}
          <motion.div variants={animations.slideUp} style={{ marginTop: '8px', padding: '20px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <Trophy size={14} color="#FCD34D" />
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA' }}>Weekly Leaderboard</p>
            </div>
            {[{ rank: 1, name: 'Jamal Torres', avatar: '🔮', pts: 8400, color: '#FCD34D' }, { rank: 2, name: 'Alex Chen', avatar: '🧠', pts: 6200, color: '#C0C0C0' }, { rank: 3, name: 'You', avatar: '👤', pts: 5800, color: '#CD7F32' }, { rank: 4, name: 'Sara Kim', avatar: '⚡', pts: 4100, color: 'rgba(255,255,255,0.3)' }].map(r => (
              <div key={r.rank} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: r.color, width: '18px', textAlign: 'center' }}>#{r.rank}</span>
                <span style={{ fontSize: '16px' }}>{r.avatar}</span>
                <span style={{ flex: 1, fontSize: '12px', fontWeight: r.name === 'You' ? 700 : 500, color: r.name === 'You' ? '#FAFAFA' : 'rgba(255,255,255,0.55)' }}>{r.name}</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: r.color }}>{r.pts.toLocaleString()} pts</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Activity feed */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <motion.p variants={animations.slideUp} style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '4px' }}>
            Activity Feed
          </motion.p>
          {MOCK_FEED.map(item => (
            <motion.div
              key={`${item.user}-${item.time}`}
              variants={animations.staggerItem}
              style={{ display: 'flex', gap: '12px', padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>
                {item.avatar}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '12px', lineHeight: 1.5, color: 'rgba(255,255,255,0.6)' }}>
                  <span style={{ fontWeight: 700, color: '#FAFAFA' }}>{item.user}</span> {item.action} <span style={{ color: item.color, fontWeight: 600 }}>{item.subject}</span>
                </p>
                <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', marginTop: '4px' }}>{item.time}</p>
              </div>
            </motion.div>
          ))}

          {/* Stats comparison teaser */}
          <motion.div variants={animations.slideUp} style={{ marginTop: '4px', padding: '16px', borderRadius: '14px', background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(129,140,248,0.05))', border: '1px solid rgba(124,58,237,0.18)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Activity size={13} color="#A78BFA" />
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA' }}>Your rank this week</p>
            </div>
            <p style={{ fontSize: '28px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#A78BFA', lineHeight: 1, marginBottom: '4px' }}>#3</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Out of 4 friends · +2 from last week</p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}
