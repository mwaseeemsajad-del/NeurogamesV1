import { motion } from 'framer-motion'
import { Play, Clock, Lock } from 'lucide-react'
import type { Game } from '@/types'
import { SKILL_META } from '@/constants'
import { animations } from '@/styles/animations'

interface GameCardProps {
  game: Game
  onPlay?: (id: string) => void
}

const DIFF_COLOR: Record<Game['difficulty'], string> = {
  easy: '#34D399',
  medium: '#F59E0B',
  hard: '#FB923C',
  expert: '#F87171',
}

const CARD_META: Record<string, { emoji: string; from: string; to: string }> = {
  '1': { emoji: '🔮', from: '#4C1D95', to: '#7C3AED' },
  '2': { emoji: '🧠', from: '#1E3A5F', to: '#2563EB' },
  '3': { emoji: '⚡', from: '#7C2D12', to: '#EA580C' },
  '4': { emoji: '🌌', from: '#312E81', to: '#6D28D9' },
  '5': { emoji: '💬', from: '#064E3B', to: '#059669' },
  '6': { emoji: '🎯', from: '#1C1917', to: '#44403C' },
}

export function GameCard({ game, onPlay }: GameCardProps) {
  const meta = CARD_META[game.id] ?? { emoji: '🎮', from: '#1a1a2e', to: '#16213e' }
  const diffColor = DIFF_COLOR[game.difficulty]

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -6, transition: { duration: 0.22, ease: [0.25,0.46,0.45,0.94] } }}
      className="group relative rounded-[var(--radius-lg)] overflow-hidden flex flex-col cursor-pointer"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      onClick={() => onPlay?.(game.id)}
    >
      {/* Thumbnail — tall */}
      <div
        className="relative h-40 flex items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(145deg, ${meta.from}, ${meta.to})` }}
      >
        {/* Radial glow behind emoji */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: `radial-gradient(circle at center, ${meta.to}60 0%, transparent 70%)` }}
        />

        <span className="relative text-6xl select-none z-10 transition-transform duration-300 group-hover:scale-115 drop-shadow-lg">
          {meta.emoji}
        </span>

        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center z-20">
          <motion.div
            initial={{ scale: 0.75 }}
            whileHover={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            className="w-13 h-13 rounded-full flex items-center justify-center shadow-2xl"
            style={{ background: 'var(--purple)', boxShadow: '0 0 28px rgba(124,58,237,0.6)' }}
          >
            {game.isPremium
              ? <Lock size={18} className="text-white" />
              : <Play size={18} className="text-white ml-0.5" />
            }
          </motion.div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 z-10">
          <span
            className="text-[10px] font-bold px-2.5 py-1 rounded-full capitalize"
            style={{ color: diffColor, background: `${diffColor}20`, border: `1px solid ${diffColor}40` }}
          >
            {game.difficulty}
          </span>
        </div>
        {game.isPremium && (
          <div className="absolute top-3 right-3 z-10">
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full text-[var(--gold)] bg-[rgba(245,158,11,0.18)] border border-[rgba(245,158,11,0.35)]">
              PRO
            </span>
          </div>
        )}

        {/* Bottom gradient fade into card */}
        <div
          className="absolute bottom-0 left-0 right-0 h-10 pointer-events-none"
          style={{ background: `linear-gradient(to bottom, transparent, var(--bg-card))` }}
        />
      </div>

      {/* Info */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '14px 14px 12px', flex: 1 }}>
        <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA', lineHeight: 1.3 }}>{game.name}</p>
        <p style={{ fontSize: '11px', lineHeight: 1.55, color: 'rgba(255,255,255,0.5)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {game.description}
        </p>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 'auto' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.28)' }}>
            <Clock size={11} />
            {Math.round(game.duration / 60)}m
          </span>
          <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
            {game.skills.slice(0, 2).map((s) => {
              const c = SKILL_META[s]?.color ?? '#818CF8'
              return (
                <span
                  key={s}
                  style={{
                    fontSize: '10px', fontWeight: 600,
                    padding: '2px 7px', borderRadius: '99px',
                    color: c,
                    background: `${c}20`,
                  }}
                >
                  {SKILL_META[s]?.name}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
