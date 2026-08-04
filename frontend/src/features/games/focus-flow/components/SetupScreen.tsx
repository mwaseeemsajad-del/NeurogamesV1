import { useState } from 'react'
import { motion } from 'framer-motion'
import { Crosshair, Clock, Gauge, ChevronRight } from 'lucide-react'
import type { Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'
import { animations } from '@/styles/animations'
import { VideoSourcePicker } from '../../shared/VideoSourcePicker'

const DIFF_STYLES: Record<Difficulty, { color: string; bg: string; border: string; glow: string }> = {
  easy:   { color: '#34D399', bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.25)',  glow: 'rgba(52,211,153,0.15)'  },
  medium: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)', glow: 'rgba(245,158,11,0.15)' },
  hard:   { color: '#F87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', glow: 'rgba(248,113,113,0.15)' },
}

interface Props {
  onStart: (diff: Difficulty, videoUrl: string | null) => void
}

export function SetupScreen({ onStart }: Props) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div
        variants={animations.staggerContainer}
        initial="initial"
        animate="animate"
        style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '24px' }}
      >
        {/* Header */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, #1C1917, #44403C)', border: '1px solid rgba(124,58,237,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(124,58,237,0.25)' }}>
            <Crosshair size={30} color="#A78BFA" />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Focus Flow
            </h1>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.4)', maxWidth: '380px' }}>
              Memorize the glowing orbs, track them as they drift among identical decoys, then pick them out. 3 failed rounds ends the game.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['#67E8F9', 'Focus'], ['#FCA5A5', 'Reaction']].map(([c, n]) => (
              <span key={n} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', color: c, background: `${c}18`, border: `1px solid ${c}25` }}>{n}</span>
            ))}
          </div>
        </motion.div>

        {/* Difficulty cards */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {(Object.entries(DIFFICULTY_CONFIGS) as [Difficulty, typeof DIFFICULTY_CONFIGS.easy][]).map(([diff, cfg]) => {
            const s = DIFF_STYLES[diff]
            return (
              <motion.button
                key={diff}
                variants={animations.staggerItem}
                whileHover={{ scale: 1.02, boxShadow: `0 0 32px ${s.glow}` }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onStart(diff, videoUrl)}
                style={{ width: '100%', padding: '18px 20px', borderRadius: '16px', border: `1px solid ${s.border}`, background: s.bg, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', textAlign: 'left' }}
              >
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${s.color}18`, border: `1px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '16px', fontWeight: 900, fontFamily: 'var(--font-display)', color: s.color }}>{cfg.targetCount}/{cfg.orbCount}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{cfg.label}</p>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 7px', borderRadius: '99px', color: s.color, background: `${s.color}18` }}>{cfg.xpMultiplier}× XP</span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Crosshair size={10} /> {cfg.targetCount} targets of {cfg.orbCount} orbs
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Clock size={10} /> {cfg.trackingTime}s tracking
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Gauge size={10} /> {cfg.baseSpeed} px/s
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} color={s.color} />
              </motion.button>
            )
          })}
        </motion.div>

        {/* Background video */}
        <VideoSourcePicker value={videoUrl} onChange={setVideoUrl} accent="#7C3AED" />

        <motion.p variants={animations.fadeIn} style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          5 rounds · +12% speed each round · 3 failed rounds = game over · Esc to exit
        </motion.p>
      </motion.div>
    </div>
  )
}
