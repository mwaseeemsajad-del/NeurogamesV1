import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Clock, Lock, Play, Search, SlidersHorizontal } from 'lucide-react'
import { animations } from '@/styles/animations'
import { SKILL_META } from '@/constants'
import type { Game } from '@/types'

export interface RichGame extends Game {
  emoji: string
  gradFrom: string
  gradTo: string
  route?: string
}

export const GAMES: RichGame[] = [
  { id: '1', name: 'Color Pattern Master', description: 'Click numbered balls in sequence as they float around the screen. Tests memory, focus, and reaction speed.', thumbnail: '', skills: ['memory', 'focus', 'reaction', 'pattern'], difficulty: 'medium', duration: 90, isPremium: false, tags: ['featured'], emoji: '🎯', gradFrom: '#4C1D95', gradTo: '#7C3AED', route: '/play/color-pattern' },
  { id: '1b', name: 'Number Sequence', description: 'Memorise a sequence of numbers then recall them in exact order. Tests working memory and concentration.', thumbnail: '', skills: ['memory', 'focus', 'learning'], difficulty: 'easy', duration: 120, isPremium: false, tags: [], emoji: '🔢', gradFrom: '#1E3A5F', gradTo: '#2563EB', route: '/play/number-sequence' },
  { id: '1d', name: 'Color Sequence Memory', description: 'Memorize a color sequence, then reproduce the exact order by tapping or by voice. Adaptive difficulty tracks your cognitive limit.', thumbnail: '', skills: ['memory', 'pattern', 'focus'], difficulty: 'medium', duration: 120, isPremium: false, tags: ['featured'], emoji: '🌈', gradFrom: '#701A75', gradTo: '#C026D3', route: '/play/color-sequence' },
  { id: '1e', name: 'Balloon Game', description: 'Balloons rise in red, blue and green. The bar at the bottom names one colour — pop only that one. The wanted colour swaps every 5 seconds.', thumbnail: '', skills: ['focus', 'reaction', 'pattern'], difficulty: 'medium', duration: 90, isPremium: false, tags: ['featured'], emoji: '🎈', gradFrom: '#0C4A6E', gradTo: '#0EA5E9', route: '/play/balloon-game' },
  { id: '1c', name: 'Number Recall', description: 'Numbers appear three at a time — memorise each group, then type the whole sequence back. Mistakes never end the game.', thumbnail: '', skills: ['memory', 'focus'], difficulty: 'medium', duration: 90, isPremium: false, tags: [], emoji: '🧮', gradFrom: '#064E3B', gradTo: '#059669', route: '/play/number-recall' },
  { id: '2', name: 'Memory Palace',   description: 'Remember and recreate card sequences from memory.',         thumbnail: '', skills: ['memory', 'focus'],    difficulty: 'hard',   duration: 240, isPremium: false, tags: [], emoji: '🧠', gradFrom: '#1E3A5F', gradTo: '#2563EB', route: '/play/memory-palace' },
  { id: '3', name: 'Neural Rush',     description: 'React to stimuli and make split-second decisions.',         thumbnail: '', skills: ['reaction', 'focus'],  difficulty: 'easy',   duration: 120, isPremium: false, tags: [], emoji: '⚡', gradFrom: '#7C2D12', gradTo: '#EA580C', route: '/play/neural-rush' },
  { id: '4', name: 'Quantum Logic',   description: 'Solve advanced logic puzzles designed by neuroscientists.',thumbnail: '', skills: ['logic', 'problem'],   difficulty: 'expert', duration: 600, isPremium: true,  tags: [], emoji: '🌌', gradFrom: '#312E81', gradTo: '#6D28D9' },
  { id: '5', name: 'Word Weave',      description: 'Form words from scrambled letters as fast as you can.',    thumbnail: '', skills: ['creativity', 'learning'], difficulty: 'easy', duration: 120, isPremium: false, tags: [], emoji: '💬', gradFrom: '#064E3B', gradTo: '#059669', route: '/play/word-weave' },
  { id: '6', name: 'Focus Flow',      description: 'Track moving targets and maintain deep concentration.',     thumbnail: '', skills: ['focus', 'reaction'],  difficulty: 'medium', duration: 180, isPremium: false, tags: [], emoji: '🎯', gradFrom: '#1C1917', gradTo: '#44403C', route: '/play/focus-flow' },
]

const DIFF_COLOR: Record<string, string> = { easy: '#34D399', medium: '#F59E0B', hard: '#FB923C', expert: '#F87171' }

function GameCard({ game }: { game: RichGame }) {
  const navigate = useNavigate()
  const diffColor = DIFF_COLOR[game.difficulty]
  const isFeatured = game.tags.includes('featured')

  function handlePlay() {
    if (game.route) navigate(game.route)
  }

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onClick={handlePlay}
      style={{
        borderRadius: '16px', overflow: 'hidden',
        background: 'rgba(255,255,255,0.03)',
        border: isFeatured ? '1px solid rgba(124,58,237,0.35)' : '1px solid rgba(255,255,255,0.07)',
        cursor: 'pointer',
        display: 'flex', flexDirection: 'column',
        boxShadow: isFeatured ? '0 0 24px rgba(124,58,237,0.12)' : 'none',
        position: 'relative',
      }}
      className="group"
    >
      {isFeatured && (
        <div style={{
          position: 'absolute', top: '12px', left: '12px', zIndex: 15,
          fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em',
          padding: '3px 8px', borderRadius: '99px',
          background: 'rgba(124,58,237,0.85)', color: '#fff',
          backdropFilter: 'blur(4px)',
        }}>
          ★ Featured
        </div>
      )}

      {/* Thumbnail */}
      <div style={{
        height: '160px', position: 'relative',
        background: `linear-gradient(145deg, ${game.gradFrom}, ${game.gradTo})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at center, ${game.gradTo}55 0%, transparent 70%)` }} />
        <span className="group-hover:scale-110" style={{ fontSize: '56px', position: 'relative', zIndex: 2, transition: 'transform 0.3s ease', display: 'block' }}>
          {game.emoji}
        </span>

        {/* Play overlay */}
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: 0, transition: 'opacity 0.2s', zIndex: 20,
        }}
          className="group-hover:opacity-100"
        >
          <div style={{
            width: '52px', height: '52px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: game.isPremium ? 'rgba(245,158,11,0.9)' : 'rgba(124,58,237,0.9)',
            boxShadow: `0 0 30px ${game.isPremium ? 'rgba(245,158,11,0.5)' : 'rgba(124,58,237,0.6)'}`,
          }}>
            {game.isPremium ? <Lock size={20} color="white" /> : <Play size={20} color="white" style={{ marginLeft: '2px' }} />}
          </div>
        </div>

        {/* Difficulty + PRO badges */}
        <div style={{ position: 'absolute', bottom: '10px', left: '12px', zIndex: 10, display: 'flex', gap: '6px' }}>
          <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px', borderRadius: '99px', textTransform: 'capitalize', color: diffColor, background: `${diffColor}22`, border: `1px solid ${diffColor}40` }}>
            {game.difficulty}
          </span>
        </div>
        {game.isPremium && (
          <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10 }}>
            <span style={{ fontSize: '9px', fontWeight: 800, padding: '3px 8px', borderRadius: '99px', color: '#F59E0B', background: 'rgba(245,158,11,0.18)', border: '1px solid rgba(245,158,11,0.35)' }}>
              PRO
            </span>
          </div>
        )}

        {/* Bottom fade */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40px', background: `linear-gradient(to bottom, transparent, ${game.gradTo}90)`, zIndex: 5 }} />
      </div>

      {/* Content */}
      <div style={{ padding: '14px 14px 12px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
        <p style={{ fontSize: '14px', fontWeight: 700, color: '#FAFAFA' }}>{game.name}</p>
        <p style={{ fontSize: '11px', lineHeight: 1.55, color: 'rgba(255,255,255,0.45)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {game.description}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 'auto' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: 'rgba(255,255,255,0.28)' }}>
            <Clock size={10} /> {Math.round(game.duration / 60)}m
          </span>
          <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
            {game.skills.slice(0, 2).map(s => {
              const c = SKILL_META[s]?.color ?? '#818CF8'
              return <span key={s} style={{ fontSize: '10px', fontWeight: 600, padding: '2px 7px', borderRadius: '99px', color: c, background: `${c}1A` }}>{SKILL_META[s]?.name}</span>
            })}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function Games() {
  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1400px', paddingBottom: '32px' }}
    >
      {/* Header */}
      <motion.div variants={animations.slideUp} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Game Library</h1>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>{GAMES.length} games available</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.28)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search games..."
              style={{ padding: '8px 14px 8px 32px', borderRadius: '9px', fontSize: '12px', color: 'rgba(255,255,255,0.6)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', outline: 'none', width: '180px' }}
            />
          </div>
          <button style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '9px', fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
            <SlidersHorizontal size={13} /> Filter
          </button>
        </div>
      </motion.div>

      {/* Grid */}
      <motion.div
        variants={animations.staggerContainer}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}
      >
        {GAMES.map(g => <GameCard key={g.id} game={g} />)}
      </motion.div>
    </motion.div>
  )
}
