import { motion } from 'framer-motion'
import type { Skill } from '@/types'
import { animations } from '@/styles/animations'

const EMOJI: Record<string, string> = {
  memory: '🧠', focus: '🎯', logic: '⚡', reaction: '🔥',
  pattern: '🔮', problem: '💡', creativity: '✨', learning: '📈',
}

export function SkillCard({ skill }: { skill: Skill }) {
  const pct = Math.round((skill.xp / (skill.xp + skill.xpToNext)) * 100)

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.16 } }}
      className="group"
      style={{
        position: 'relative',
        borderRadius: '12px',
        padding: '14px 16px 12px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        cursor: 'default',
        transition: 'border-color 160ms, background 160ms',
        borderLeft: `3px solid ${skill.color}`,
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = `${skill.color}55`
        el.style.background = 'var(--bg-card-hover)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'var(--border)'
        el.style.borderLeftColor = skill.color
        el.style.background = 'var(--bg-card)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '9px', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px',
          background: `${skill.color}18`,
          border: `1px solid ${skill.color}30`,
        }}>
          {EMOJI[skill.id] ?? '🎮'}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {skill.name}
            </p>
            <span style={{
              fontSize: '10px', fontWeight: 700,
              padding: '2px 8px', borderRadius: '99px', flexShrink: 0,
              color: skill.color,
              background: `${skill.color}18`,
              border: `1px solid ${skill.color}28`,
            }}>
              Lv {skill.level}
            </span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>
            {skill.xp.toLocaleString()} XP Earned
          </p>
        </div>
      </div>

      {/* Progress */}
      <div>
        <div style={{ height: '5px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 }}
            style={{
              height: '100%',
              borderRadius: '99px',
              background: `linear-gradient(90deg, ${skill.color}99, ${skill.color})`,
              boxShadow: `0 0 8px ${skill.color}55`,
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
          <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>{pct}% to next level</span>
          <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>{skill.xpToNext.toLocaleString()} XP left</span>
        </div>
      </div>
    </motion.div>
  )
}
