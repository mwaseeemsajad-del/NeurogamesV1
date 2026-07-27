import { motion } from 'framer-motion'
import type { ColorId } from '../types'
import { COLOR_BY_ID } from '../types'

export interface Burst {
  id: number
  x: number
  y: number
  colorId: ColorId
  /** points scored, drawn as a floating number; negative reads as a penalty */
  points: number
  size: number
}

const SHARD_COUNT = 8

/**
 * Rubber shards flying out of a popped balloon plus the points that pop was
 * worth. Purely decorative — the arena removes it on animation end.
 */
export function PopBurst({ burst, onDone }: { burst: Burst; onDone: (id: number) => void }) {
  const c = COLOR_BY_ID[burst.colorId]
  const gain = burst.points >= 0
  const spread = burst.size * 0.95

  return (
    <div style={{ position: 'absolute', left: burst.x, top: burst.y, width: 0, height: 0, zIndex: 20, pointerEvents: 'none' }}>
      {Array.from({ length: SHARD_COUNT }, (_, i) => {
        const angle = (i / SHARD_COUNT) * Math.PI * 2 + burst.id
        const dist = spread * (0.55 + ((i * 37) % 50) / 100)
        return (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist + spread * 0.35,
              opacity: 0,
              scale: 0.3,
              rotate: (i % 2 ? 1 : -1) * 180,
            }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: Math.max(5, burst.size * 0.13),
              height: Math.max(5, burst.size * 0.13),
              borderRadius: '46% 54% 60% 40% / 50% 42% 58% 50%',
              background: i % 2 ? c.hex : c.light,
            }}
          />
        )
      })}

      <motion.span
        initial={{ y: 0, opacity: 0, scale: 0.7 }}
        animate={{ y: -52, opacity: [0, 1, 1, 0], scale: 1 }}
        transition={{ duration: 0.75, ease: 'easeOut', times: [0, 0.15, 0.6, 1] }}
        onAnimationComplete={() => onDone(burst.id)}
        style={{
          position: 'absolute',
          transform: 'translateX(-50%)',
          fontSize: '20px',
          fontWeight: 900,
          fontFamily: 'var(--font-display)',
          whiteSpace: 'nowrap',
          color: gain ? '#34D399' : '#F87171',
          textShadow: '0 2px 12px rgba(0,0,0,0.7)',
        }}
      >
        {gain ? '+' : ''}{burst.points}
      </motion.span>
    </div>
  )
}
