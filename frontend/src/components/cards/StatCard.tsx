import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { animations } from '@/styles/animations'

interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  change?: number
  changeLabel?: string
  icon?: LucideIcon
  accent: string
  iconBg?: string
}

export function StatCard({ label, value, unit, change, changeLabel, icon: Icon, accent, iconBg }: StatCardProps) {
  const up = (change ?? 0) >= 0
  const TrendIcon = up ? TrendingUp : TrendingDown
  const trendColor = up ? '#34D399' : '#F87171'

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -3, transition: { duration: 0.18 } }}
      style={{
        position: 'relative',
        borderRadius: '14px',
        overflow: 'hidden',
        padding: '20px 20px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-md)',
        cursor: 'default',
      }}
    >
      {/* Top accent hairline */}
      <div style={{
        position: 'absolute',
        top: 0, left: '20px', right: '20px',
        height: '1px',
        background: `linear-gradient(90deg, transparent, ${accent}80, transparent)`,
      }} />

      {/* Label + icon */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)' }}>
          {label}
        </p>
        {Icon && (
          <div style={{
            width: '32px', height: '32px',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: iconBg ?? `${accent}1E`,
            border: `1px solid ${accent}30`,
          }}>
            <Icon size={15} style={{ color: accent }} />
          </div>
        )}
      </div>

      {/* Big number */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', lineHeight: 1 }}>
        <span style={{
          fontSize: '2.6rem',
          fontWeight: 800,
          fontFamily: 'var(--font-display)',
          letterSpacing: '-0.02em',
          color: accent,
          lineHeight: 1,
        }}>
          {value}
        </span>
        {unit && (
          <span style={{ fontSize: '13px', fontWeight: 500, color: 'rgba(255,255,255,0.28)', paddingBottom: '5px' }}>
            {unit}
          </span>
        )}
      </div>

      {/* Trend */}
      {change !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '3px',
            fontSize: '11px', fontWeight: 600,
            padding: '2px 7px', borderRadius: '99px',
            color: trendColor,
            background: `${trendColor}18`,
          }}>
            <TrendIcon size={10} strokeWidth={2.5} />
            {up && change > 0 ? '+' : ''}{change}
          </span>
          {changeLabel && (
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>{changeLabel}</span>
          )}
        </div>
      )}

      {/* Corner glow */}
      <div style={{
        position: 'absolute',
        bottom: '-24px', right: '-24px',
        width: '100px', height: '100px',
        borderRadius: '50%',
        background: accent,
        opacity: 0.07,
        filter: 'blur(28px)',
        pointerEvents: 'none',
      }} />
    </motion.div>
  )
}
