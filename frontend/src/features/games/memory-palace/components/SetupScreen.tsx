import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Layers, LayoutGrid, Hash, Zap, ChevronRight, Video, X, Upload } from 'lucide-react'
import type { Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'
import { animations } from '@/styles/animations'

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
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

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
        style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '24px' }}
      >
        {/* Header */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(129,140,248,0.3), rgba(167,139,250,0.2))', border: '1px solid rgba(129,140,248,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(129,140,248,0.2)' }}>
            <Layers size={30} color="#818CF8" />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Memory Palace
            </h1>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.4)', maxWidth: '380px' }}>
              Watch the cards light up one by one, then click them back in the exact same order. The sequence grows each round. 3 failed rounds ends the game.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['#818CF8','Memory'],['#67E8F9','Focus']].map(([c,n]) => (
              <span key={n} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', color: c, background: `${c}18`, border: `1px solid ${c}25` }}>{n}</span>
            ))}
          </div>
        </motion.div>

        {/* Difficulty cards */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {(Object.entries(DIFFICULTY_CONFIGS) as [Difficulty, typeof DIFFICULTY_CONFIGS.easy][]).map(([diff, cfg]) => {
            const s = DIFF_STYLES[diff]
            const prog = cfg.sequenceProgression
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
                  <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: s.color }}>{cfg.gridLabel}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{cfg.label}</p>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 7px', borderRadius: '99px', color: s.color, background: `${s.color}18` }}>{cfg.xpMultiplier}× XP</span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <LayoutGrid size={10} /> {cfg.gridLabel} grid · {cfg.gridSize} cards
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Hash size={10} /> {prog[0]}–{prog[prog.length - 1]} in sequence
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Zap size={10} /> {cfg.showMs}ms flash
                    </span>
                  </div>
                </div>
                <ChevronRight size={16} color={s.color} />
              </motion.button>
            )
          })}
        </motion.div>

        {/* Video upload */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={13} color="rgba(255,255,255,0.35)" />
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Background Video (optional)</p>
            {videoUrl && (
              <button onClick={() => setVideoUrl(null)} aria-label="Remove background video" style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center' }}>
                <X size={14} />
              </button>
            )}
          </div>
          {videoUrl ? (
            <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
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
              style={{ height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', background: dragging ? 'rgba(124,58,237,0.08)' : 'transparent', transition: 'background 0.15s' }}
            >
              <Upload size={18} color="rgba(255,255,255,0.2)" />
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)' }}>Drop video or click to browse</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </motion.div>

        <motion.p variants={animations.fadeIn} style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          5 rounds · sequence grows each round · 3 failed rounds = game over · Esc to exit
        </motion.p>
      </motion.div>
    </div>
  )
}
