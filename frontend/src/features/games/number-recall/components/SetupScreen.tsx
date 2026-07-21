import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Layers, Clock, Hash, Play, Video, X, Upload, Minus, Plus, Settings2 } from 'lucide-react'
import type { Difficulty, GameConfig } from '../types'
import {
  DIFFICULTY_PRESETS, GROUP_SIZE, DEFAULT_MEMORIZE_TIME, MEMORIZE_TIME_OPTIONS,
  MIN_COUNT, MAX_COUNT, CUSTOM_MAX_NUMBER, buildConfig,
} from '../types'
import { animations } from '@/styles/animations'

const DIFF_STYLES: Record<Difficulty, { color: string; bg: string; border: string; glow: string }> = {
  easy:   { color: '#34D399', bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.25)',  glow: 'rgba(52,211,153,0.15)'  },
  medium: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  glow: 'rgba(245,158,11,0.15)'  },
  hard:   { color: '#F87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', glow: 'rgba(248,113,113,0.15)' },
  custom: { color: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.25)', glow: 'rgba(167,139,250,0.15)' },
}

interface Props {
  onStart: (config: GameConfig, videoUrl: string | null) => void
}

export function SetupScreen({ onStart }: Props) {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [customCount, setCustomCount] = useState(5)
  const [memorizeTime, setMemorizeTime] = useState(DEFAULT_MEMORIZE_TIME)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const selStyle = DIFF_STYLES[difficulty]
  const count = difficulty === 'custom' ? customCount : DIFFICULTY_PRESETS[difficulty].count
  const groups = Math.ceil(count / GROUP_SIZE)

  function handleFile(file: File) {
    if (!file.type.startsWith('video/')) return
    setVideoUrl(URL.createObjectURL(file))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div
        variants={animations.staggerContainer}
        initial="initial"
        animate="animate"
        style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '20px' }}
      >
        {/* Header */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(52,211,153,0.3), rgba(103,232,249,0.2))', border: '1px solid rgba(52,211,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(52,211,153,0.2)' }}>
            <Layers size={30} color="#34D399" />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Number Recall
            </h1>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.4)', maxWidth: '400px' }}>
              Numbers appear {GROUP_SIZE} at a time. Memorise each group, then type the full sequence back in order. Mistakes don't end the game — you'll see them at the finish.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['#818CF8', 'Memory'], ['#67E8F9', 'Focus']].map(([c, n]) => (
              <span key={n} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', color: c, background: `${c}18`, border: `1px solid ${c}25` }}>{n}</span>
            ))}
          </div>
        </motion.div>

        {/* Difficulty cards */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
          {(['easy', 'medium', 'hard', 'custom'] as Difficulty[]).map(diff => {
            const s = DIFF_STYLES[diff]
            const selected = difficulty === diff
            const isCustom = diff === 'custom'
            const label = isCustom ? 'Custom' : DIFFICULTY_PRESETS[diff].label
            const diffCount = isCustom ? customCount : DIFFICULTY_PRESETS[diff].count
            return (
              <motion.button
                key={diff}
                variants={animations.staggerItem}
                whileHover={{ scale: 1.03, boxShadow: `0 0 24px ${s.glow}` }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setDifficulty(diff)}
                style={{
                  padding: '16px 12px', borderRadius: '14px', cursor: 'pointer', textAlign: 'center',
                  border: `1px solid ${selected ? s.color : s.border}`,
                  background: selected ? s.bg : 'rgba(255,255,255,0.02)',
                  boxShadow: selected ? `0 0 24px ${s.glow}` : 'none',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                  transition: 'border 0.15s, background 0.15s',
                }}
              >
                {isCustom
                  ? <Settings2 size={20} color={s.color} />
                  : <span style={{ fontSize: '20px', fontWeight: 900, fontFamily: 'var(--font-display)', color: s.color, lineHeight: 1 }}>{diffCount}</span>}
                <span style={{ fontSize: '13px', fontWeight: 800, color: selected ? '#FAFAFA' : 'rgba(255,255,255,0.55)', fontFamily: 'var(--font-display)' }}>{label}</span>
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
                  {isCustom ? 'pick quantity' : `${diffCount} numbers`}
                </span>
              </motion.button>
            )
          })}
        </motion.div>

        {/* Custom quantity stepper */}
        {difficulty === 'custom' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            style={{ borderRadius: '14px', border: '1px solid rgba(167,139,250,0.2)', background: 'rgba(167,139,250,0.05)', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Hash size={12} color="#A78BFA" /> Quantity of numbers
              </p>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '3px' }}>{MIN_COUNT}–{MAX_COUNT} · range 1–{CUSTOM_MAX_NUMBER}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCustomCount(c => Math.max(MIN_COUNT, c - 1))}
                disabled={customCount <= MIN_COUNT}
                style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: customCount <= MIN_COUNT ? 'rgba(255,255,255,0.15)' : '#FAFAFA', cursor: customCount <= MIN_COUNT ? 'default' : 'pointer' }}>
                <Minus size={14} />
              </motion.button>
              <span style={{ fontSize: '22px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#A78BFA', minWidth: '32px', textAlign: 'center' }}>{customCount}</span>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCustomCount(c => Math.min(MAX_COUNT, c + 1))}
                disabled={customCount >= MAX_COUNT}
                style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: customCount >= MAX_COUNT ? 'rgba(255,255,255,0.15)' : '#FAFAFA', cursor: customCount >= MAX_COUNT ? 'default' : 'pointer' }}>
                <Plus size={14} />
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Memorize timer */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '14px 16px' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <Clock size={12} color="#67E8F9" /> Time per group of {GROUP_SIZE}
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {MEMORIZE_TIME_OPTIONS.map(t => {
              const selected = memorizeTime === t
              return (
                <motion.button key={t} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setMemorizeTime(t)}
                  style={{
                    padding: '8px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-display)', cursor: 'pointer',
                    color: selected ? '#09090F' : 'rgba(255,255,255,0.5)',
                    background: selected ? '#67E8F9' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${selected ? '#67E8F9' : 'rgba(255,255,255,0.09)'}`,
                    boxShadow: selected ? '0 0 16px rgba(103,232,249,0.3)' : 'none',
                    transition: 'all 0.15s',
                  }}>
                  {t}s
                </motion.button>
              )
            })}
          </div>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', marginTop: '10px' }}>
            Timer starts only when you press Start — take your time to get ready.
          </p>
        </motion.div>

        {/* Video upload */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={13} color="rgba(255,255,255,0.35)" />
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Background Video (optional)</p>
            {videoUrl && (
              <button onClick={() => setVideoUrl(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center' }}>
                <X size={14} />
              </button>
            )}
          </div>
          {videoUrl ? (
            <div style={{ position: 'relative', height: '120px', overflow: 'hidden' }}>
              <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.7 }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#34D399' }}>✓ Video ready</span>
              </div>
            </div>
          ) : (
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              style={{ height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer', background: dragging ? 'rgba(124,58,237,0.08)' : 'transparent', transition: 'background 0.15s' }}
            >
              <Upload size={16} color="rgba(255,255,255,0.2)" />
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)' }}>Drop video or click to browse</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </motion.div>

        {/* Start */}
        <motion.button
          variants={animations.slideUp}
          whileHover={{ scale: 1.02, boxShadow: `0 0 32px ${selStyle.glow}` }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onStart(buildConfig(difficulty, customCount, memorizeTime), videoUrl)}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '15px', borderRadius: '14px', fontSize: '15px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #059669, #34D399)', boxShadow: '0 0 24px rgba(52,211,153,0.3)', border: 'none', cursor: 'pointer' }}
        >
          <Play size={17} /> Play — {count} numbers · {groups} group{groups !== 1 ? 's' : ''} of {GROUP_SIZE} · {memorizeTime}s each
        </motion.button>

        <motion.p variants={animations.fadeIn} style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          Wrong answers never end the game · mistakes shown at the end · Esc to pause
        </motion.p>
      </motion.div>
    </div>
  )
}
