import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Users, Globe, Trophy, Zap, Flame, TrendingUp } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import type { NotificationType } from '@/services/notifications'

const FEED_ICONS: Record<NotificationType, { icon: React.ElementType; color: string }> = {
  achievement: { icon: Trophy,     color: '#F59E0B' },
  levelup:     { icon: Zap,        color: '#A78BFA' },
  streak:      { icon: Flame,      color: '#F97316' },
  system:      { icon: TrendingUp, color: '#67E8F9' },
}

function timeAgo(ts: number): string {
  const mins = Math.floor((Date.now() - ts) / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function Social() {
  const user = useAppStore(s => s.user)
  const notifications = useAppStore(s => s.notifications)
  const feed = useMemo(() => notifications.slice(0, 12), [notifications])

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1100px', paddingBottom: '32px' }}
    >
      {/* Header */}
      <motion.div variants={animations.slideUp}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Social</h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>Friends, rankings, and activity</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px', alignItems: 'start' }}>
        {/* Friends — honest empty state, no fake people */}
        <motion.div variants={animations.slideUp}
          style={{ padding: '40px 24px', borderRadius: '18px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)' }}>
            <Users size={24} color="#A78BFA" />
          </div>
          <div>
            <p style={{ fontSize: '15px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', marginBottom: '6px' }}>No friends yet</p>
            <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.7, maxWidth: '300px' }}>
              Friend requests, profile comparison, and shared leaderboards arrive with online accounts.
              Your progress is already being tracked so you'll be ready.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: '10px', background: 'rgba(103,232,249,0.06)', border: '1px solid rgba(103,232,249,0.15)' }}>
            <Globe size={12} color="#67E8F9" />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>Online features coming with backend support</span>
          </div>
        </motion.div>

        {/* Your activity — real events only */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <motion.p variants={animations.slideUp} style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.28)', marginBottom: '4px' }}>
            Your Activity
          </motion.p>
          {feed.length === 0 ? (
            <motion.div variants={animations.slideUp}
              style={{ padding: '32px 20px', borderRadius: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', lineHeight: 1.7 }}>
                Nothing here yet. Achievements, level-ups, and streaks you earn will appear in this feed.
              </p>
            </motion.div>
          ) : (
            feed.map(item => {
              const { icon: Icon, color } = FEED_ICONS[item.type]
              return (
                <motion.div
                  key={item.id}
                  variants={animations.staggerItem}
                  style={{ display: 'flex', gap: '12px', padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={14} color={color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '12px', lineHeight: 1.5, color: 'rgba(255,255,255,0.6)' }}>
                      <span style={{ fontWeight: 700, color: '#FAFAFA' }}>{user?.username ?? 'You'}</span>{' '}
                      <span style={{ color, fontWeight: 600 }}>{item.title}</span>
                    </p>
                    <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', marginTop: '4px' }}>{timeAgo(item.timestamp)}</p>
                  </div>
                </motion.div>
              )
            })
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}
