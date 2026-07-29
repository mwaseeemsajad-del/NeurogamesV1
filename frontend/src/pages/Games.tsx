import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Clock, Lock, Play, Search, SlidersHorizontal } from 'lucide-react'
import { animations } from '@/styles/animations'
import { SKILL_META } from '@/constants'
import { GAME_GLYPHS } from '@/components/icons/GameGlyphs'
import type { Game } from '@/types'

export interface RichGame extends Game {
  /** deep base tone for the card plate */
  gradFrom: string
  gradTo: string
  /** the single bright tone: glyph accent, hover rule, featured mark */
  accent: string
  route?: string
}

export const GAMES: RichGame[] = [
  { id: '1', name: 'Color Pattern Master', description: 'Click numbered balls in sequence as they float around the screen. Tests memory, focus, and reaction speed.', thumbnail: '', skills: ['memory', 'focus', 'reaction', 'pattern'], difficulty: 'medium', duration: 90, isPremium: false, tags: ['featured'], gradFrom: '#2A1B4D', gradTo: '#7C3AED', accent: '#A78BFA', route: '/play/color-pattern' },
  { id: '1b', name: 'Number Sequence', description: 'Memorise a sequence of numbers then recall them in exact order. Tests working memory and concentration.', thumbnail: '', skills: ['memory', 'focus', 'learning'], difficulty: 'easy', duration: 120, isPremium: false, tags: [], gradFrom: '#14263F', gradTo: '#2563EB', accent: '#60A5FA', route: '/play/number-sequence' },
  { id: '1d', name: 'Color Sequence Memory', description: 'Memorize a color sequence, then reproduce the exact order by tapping or by voice. Adaptive difficulty tracks your cognitive limit.', thumbnail: '', skills: ['memory', 'pattern', 'focus'], difficulty: 'medium', duration: 120, isPremium: false, tags: ['featured'], gradFrom: '#3D0F42', gradTo: '#C026D3', accent: '#E879F9', route: '/play/color-sequence' },
  { id: '1e', name: 'Balloon Game', description: 'Shapes rise in red, blue and green — circle through nonagon. The bar names one colour AND one shape; tap only the marks matching both. The pairing swaps every 5 seconds.', thumbnail: '', skills: ['focus', 'reaction', 'pattern'], difficulty: 'medium', duration: 90, isPremium: false, tags: ['featured'], gradFrom: '#0A2E44', gradTo: '#0EA5E9', accent: '#38BDF8', route: '/play/balloon-game' },
  { id: '1c', name: 'Number Recall', description: 'Numbers appear three at a time — memorise each group, then type the whole sequence back. Mistakes never end the game.', thumbnail: '', skills: ['memory', 'focus'], difficulty: 'medium', duration: 90, isPremium: false, tags: [], gradFrom: '#0A3328', gradTo: '#059669', accent: '#34D399', route: '/play/number-recall' },
  { id: '2', name: 'Memory Palace',   description: 'Remember and recreate card sequences from memory.',         thumbnail: '', skills: ['memory', 'focus'],    difficulty: 'hard',   duration: 240, isPremium: false, tags: [], gradFrom: '#1B1F44', gradTo: '#4338CA', accent: '#818CF8', route: '/play/memory-palace' },
  { id: '3', name: 'Neural Rush',     description: 'React to stimuli and make split-second decisions.',         thumbnail: '', skills: ['reaction', 'focus'],  difficulty: 'easy',   duration: 120, isPremium: false, tags: [], gradFrom: '#3F1A0C', gradTo: '#EA580C', accent: '#FB923C', route: '/play/neural-rush' },
  { id: '4', name: 'Quantum Logic',   description: 'Solve advanced logic puzzles designed by neuroscientists.',thumbnail: '', skills: ['logic', 'problem'],   difficulty: 'expert', duration: 600, isPremium: true,  tags: [], gradFrom: '#1E1B4B', gradTo: '#6D28D9', accent: '#C4B5FD' },
  { id: '5', name: 'Word Weave',      description: 'Form words from scrambled letters as fast as you can.',    thumbnail: '', skills: ['creativity', 'learning'], difficulty: 'easy', duration: 120, isPremium: false, tags: [], gradFrom: '#0A322C', gradTo: '#0D9488', accent: '#5EEAD4', route: '/play/word-weave' },
  { id: '6', name: 'Focus Flow',      description: 'Track moving targets and maintain deep concentration.',     thumbnail: '', skills: ['focus', 'reaction'],  difficulty: 'medium', duration: 180, isPremium: false, tags: [], gradFrom: '#0B2E33', gradTo: '#0891B2', accent: '#67E8F9', route: '/play/focus-flow' },
]

const DIFF_COLOR: Record<string, string> = { easy: '#34D399', medium: '#F59E0B', hard: '#FB923C', expert: '#F87171' }

function GameCard({ game }: { game: RichGame }) {
  const navigate = useNavigate()
  const diffColor = DIFF_COLOR[game.difficulty]
  const isFeatured = game.tags.includes('featured')
  const Glyph = GAME_GLYPHS[game.id]

  function handlePlay() {
    if (game.route) navigate(game.route)
  }

  return (
    <motion.div
      variants={animations.staggerItem}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      onClick={handlePlay}
      style={{
        borderRadius: '14px', overflow: 'hidden',
        background: 'rgba(255,255,255,0.025)',
        border: isFeatured ? `1px solid ${game.accent}33` : '1px solid rgba(255,255,255,0.07)',
        cursor: 'pointer',
        display: 'flex', flexDirection: 'column',
        boxShadow: isFeatured ? `0 0 26px ${game.accent}14` : 'none',
        position: 'relative',
      }}
      className="group"
    >
      {isFeatured && (
        <div style={{
          position: 'absolute', top: '12px', left: '12px', zIndex: 15,
          fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em',
          padding: '3px 9px', borderRadius: '4px',
          background: 'rgba(9,9,15,0.55)', color: game.accent,
          border: `1px solid ${game.accent}44`,
          backdropFilter: 'blur(6px)',
        }}>
          Featured
        </div>
      )}

      {/* Plate — deep base so the monoline mark stays legible */}
      <div style={{
        height: '160px', position: 'relative',
        background: `linear-gradient(165deg, ${game.gradFrom} 0%, #0A0A11 88%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* engineering grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
          maskImage: 'radial-gradient(ellipse at 50% 45%, #000 20%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, #000 20%, transparent 78%)',
        }} />
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 44%, ${game.accent}22 0%, transparent 62%)` }} />

        <div
          className="group-hover:opacity-100"
          style={{
            position: 'relative', zIndex: 2, display: 'flex',
            color: 'rgba(255,255,255,0.9)',
            opacity: 0.88,
            transition: 'opacity 0.25s ease, transform 0.25s ease',
          }}
        >
          {Glyph && <Glyph size={64} accent={game.accent} />}
        </div>

        {/* Play overlay */}
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(6,6,12,0.62)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: 0, transition: 'opacity 0.2s', zIndex: 20,
          backdropFilter: 'blur(2px)',
        }}
          className="group-hover:opacity-100"
        >
          <div style={{
            width: '48px', height: '48px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.06)',
            border: `1px solid ${game.isPremium ? '#F59E0B' : game.accent}`,
            color: game.isPremium ? '#F59E0B' : game.accent,
            boxShadow: `0 0 26px ${game.isPremium ? 'rgba(245,158,11,0.28)' : `${game.accent}3D`}`,
          }}>
            {game.isPremium ? <Lock size={17} /> : <Play size={17} style={{ marginLeft: '2px' }} />}
          </div>
        </div>

        {/* Difficulty + PRO badges */}
        <div style={{ position: 'absolute', bottom: '10px', left: '12px', zIndex: 10, display: 'flex', gap: '6px' }}>
          <span style={{ fontSize: '9px', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.1em', color: diffColor, background: 'rgba(9,9,15,0.5)', border: `1px solid ${diffColor}3D` }}>
            {game.difficulty}
          </span>
        </div>
        {game.isPremium && (
          <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 10 }}>
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.14em', padding: '3px 8px', borderRadius: '4px', color: '#F59E0B', background: 'rgba(9,9,15,0.5)', border: '1px solid rgba(245,158,11,0.4)' }}>
              PRO
            </span>
          </div>
        )}

        {/* hairline in the game's own tone, instead of a coloured wash */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '1px', background: `linear-gradient(90deg, transparent, ${game.accent}80, transparent)`, zIndex: 5 }} />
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
