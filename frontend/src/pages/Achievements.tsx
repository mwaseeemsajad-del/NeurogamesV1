import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Lock, CheckCircle2 } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import { getAchievements, TIER_COLORS } from '@/services/achievements'
import type { AchievementCategory } from '@/types'

const CATEGORY_LABELS: Partial<Record<AchievementCategory, string>> = {
  performance: 'Performance',
  skill: 'XP & Levels',
  streak: 'Streaks',
}

export default function Achievements() {
  const sessionsVersion = useAppStore(s => s.sessionsVersion)
  const achievements = useMemo(() => getAchievements(), [sessionsVersion])

  const unlockedCount = achievements.filter(a => a.unlockedAt).length
  const categories = (['performance', 'skill', 'streak'] as AchievementCategory[])
    .map(cat => ({ cat, items: achievements.filter(a => a.category === cat) }))
    .filter(g => g.items.length > 0)

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', paddingBottom: '32px' }}
    >
      {/* Header */}
      <motion.div variants={animations.slideUp}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Achievements</h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
          {unlockedCount} of {achievements.length} unlocked — earned from your real play history
        </p>
        {/* Overall progress */}
        <div style={{ marginTop: '14px', maxWidth: '360px', height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg, #7C3AED, #A78BFA)', boxShadow: '0 0 10px rgba(124,58,237,0.5)' }}
          />
        </div>
      </motion.div>

      {categories.map(({ cat, items }) => (
        <motion.div key={cat} variants={animations.slideUp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)' }}>
            {CATEGORY_LABELS[cat]}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
            {items.map(a => {
              const unlocked = a.unlockedAt !== null
              const tierColor = TIER_COLORS[a.tier]
              const pct = Math.round((a.current / a.target) * 100)
              return (
                <motion.div
                  key={a.id}
                  variants={animations.staggerItem}
                  whileHover={{ y: -3 }}
                  style={{
                    padding: '18px',
                    borderRadius: '16px',
                    background: unlocked ? `linear-gradient(135deg, ${tierColor}10, rgba(255,255,255,0.02))` : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${unlocked ? `${tierColor}40` : 'rgba(255,255,255,0.07)'}`,
                    boxShadow: unlocked ? `0 0 20px ${tierColor}15` : 'none',
                    display: 'flex', flexDirection: 'column', gap: '12px',
                    opacity: unlocked ? 1 : 0.75,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px',
                      background: unlocked ? `${tierColor}1E` : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${unlocked ? `${tierColor}40` : 'rgba(255,255,255,0.08)'}`,
                      filter: unlocked ? 'none' : 'grayscale(1)',
                    }}>
                      {a.icon}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                        <p style={{ fontSize: '14px', fontWeight: 700, color: '#FAFAFA' }}>{a.name}</p>
                        {unlocked
                          ? <CheckCircle2 size={13} color={tierColor} style={{ flexShrink: 0 }} />
                          : <Lock size={11} color="rgba(255,255,255,0.25)" style={{ flexShrink: 0 }} />}
                      </div>
                      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{a.description}</p>
                    </div>
                    <span style={{
                      fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em',
                      padding: '3px 8px', borderRadius: '99px', flexShrink: 0,
                      color: tierColor, background: `${tierColor}18`, border: `1px solid ${tierColor}30`,
                    }}>
                      {a.tier}
                    </span>
                  </div>

                  {unlocked ? (
                    <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
                      Unlocked {new Date(a.unlockedAt!).toLocaleDateString()}
                    </p>
                  ) : (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>Progress</span>
                        <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>
                          {a.current.toLocaleString()} / {a.target.toLocaleString()}
                        </span>
                      </div>
                      <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          style={{ height: '100%', borderRadius: '99px', background: tierColor, boxShadow: `0 0 8px ${tierColor}60` }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
