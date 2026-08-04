import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Play, ChevronRight, X, Video } from 'lucide-react'
import type { Difficulty } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'
import { VideoFrame } from '../../shared/VideoFrame'
import { YouTubeLinkField } from '../../shared/YouTubeLinkField'
import { parseYouTube } from '../../shared/videoSource'

interface SetupScreenProps {
  onStart: (difficulty: Difficulty, videoUrl: string | null) => void
}

const DIFF_META = {
  easy:   { label: 'Easy',   color: '#34D399', desc: '25 balls · Slow · 2 min',   icon: '🟢', hint: 'Perfect for beginners' },
  medium: { label: 'Medium', color: '#F59E0B', desc: '35 balls · Medium · 90s',    icon: '🟡', hint: 'A real challenge' },
  hard:   { label: 'Hard',   color: '#F87171', desc: '50 balls · Fast · 60s',      icon: '🔴', hint: 'For the brave' },
}

export function SetupScreen({ onStart }: SetupScreenProps) {
  const [selected, setSelected] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [videoName, setVideoName] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  /** Only URLs this screen minted may be revoked — never one handed to a game. */
  const ownedBlob = useRef<string | null>(null)

  function choose(url: string | null, name: string | null, blob: string | null = null) {
    if (ownedBlob.current && ownedBlob.current !== url) URL.revokeObjectURL(ownedBlob.current)
    ownedBlob.current = blob
    setVideoUrl(url)
    setVideoName(name)
  }

  function handleFile(file: File) {
    if (!file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    choose(url, file.name, url)
  }

  function handleLink(link: string) {
    const video = parseYouTube(link)
    choose(link, video ? `YouTube · ${video.id}` : link)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const cfg = DIFFICULTY_CONFIGS[selected]

  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 40% 40%, #1a0a2e 0%, #09090F 70%)' }}
    >
      {/* Background glow orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-[100px]" style={{ background: '#7C3AED' }} />
      <div className="absolute bottom-20 right-1/4 w-80 h-80 rounded-full opacity-8 blur-[80px]" style={{ background: '#EC4899' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{ width: '100%', maxWidth: '860px', padding: '0 24px', zIndex: 10 }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            style={{ fontSize: '48px', marginBottom: '12px' }}
          >
            🎯
          </motion.div>
          <h1 style={{
            fontSize: '2.2rem', fontWeight: 800, color: '#FAFAFA',
            fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '8px',
          }}>
            Color Pattern Master
          </h1>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.45)', maxWidth: '400px', margin: '0 auto' }}>
            Click the numbered balls in sequence. Train your memory, focus, and reaction speed.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

          {/* Difficulty selection */}
          <div>
            <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.3)', marginBottom: '12px' }}>
              Select Difficulty
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(Object.keys(DIFF_META) as Difficulty[]).map((d) => {
                const m = DIFF_META[d]
                const active = selected === d
                return (
                  <motion.button
                    key={d}
                    onClick={() => setSelected(d)}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '14px',
                      padding: '14px 16px',
                      borderRadius: '14px',
                      border: active ? `1px solid ${m.color}55` : '1px solid rgba(255,255,255,0.07)',
                      background: active ? `${m.color}14` : 'rgba(255,255,255,0.03)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 150ms',
                      boxShadow: active ? `0 0 20px ${m.color}20` : 'none',
                    }}
                  >
                    <span style={{ fontSize: '22px' }}>{m.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '14px', fontWeight: 700, color: active ? m.color : '#FAFAFA', marginBottom: '2px' }}>
                        {m.label}
                      </p>
                      <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>{m.desc}</p>
                    </div>
                    {active && (
                      <motion.div layoutId="diff-check" style={{ width: '8px', height: '8px', borderRadius: '50%', background: m.color, boxShadow: `0 0 8px ${m.color}` }} />
                    )}
                  </motion.button>
                )
              })}
            </div>

            {/* Stats preview */}
            <div style={{ marginTop: '16px', padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
                {[
                  { label: 'Balls', value: cfg.ballCount, icon: '🎱' },
                  { label: 'Time', value: `${cfg.timeLimit}s`, icon: '⏱' },
                  { label: 'XP Mult', value: `${cfg.xpMultiplier}x`, icon: '⚡' },
                ].map(({ label, value, icon }) => (
                  <div key={label}>
                    <p style={{ fontSize: '18px', marginBottom: '2px' }}>{icon}</p>
                    <p style={{ fontSize: '16px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{value}</p>
                    <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Video background */}
          <div>
            <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.3)', marginBottom: '12px' }}>
              Background Video <span style={{ color: 'rgba(255,255,255,0.2)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
            </p>

            {videoUrl ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(124,58,237,0.3)' }}
              >
                <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
                  <VideoFrame src={videoUrl} />
                </div>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)' }} />
                <div style={{ position: 'absolute', bottom: '10px', left: '12px', right: '40px' }}>
                  <p style={{ fontSize: '11px', fontWeight: 600, color: '#FAFAFA', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{videoName}</p>
                </div>
                <button
                  onClick={() => choose(null, null)}
                  aria-label="Remove background video"
                  style={{ position: 'absolute', top: '8px', right: '8px', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <X size={13} />
                </button>
              </motion.div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                style={{
                  height: '160px',
                  borderRadius: '14px',
                  border: `2px dashed ${dragging ? 'rgba(124,58,237,0.7)' : 'rgba(255,255,255,0.12)'}`,
                  background: dragging ? 'rgba(124,58,237,0.07)' : 'rgba(255,255,255,0.02)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px',
                  cursor: 'pointer',
                  transition: 'all 150ms',
                }}
              >
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Video size={20} style={{ color: '#A78BFA' }} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>Drop video here</p>
                  <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)', marginTop: '2px' }}>MP4, MOV, WEBM</p>
                </div>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
            />

            <div style={{ marginTop: '12px' }}>
              <YouTubeLinkField accent="#7C3AED" onAccept={handleLink} />
            </div>

            {/* Skills trained */}
            <div style={{ marginTop: '14px', padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '10px' }}>Skills You'll Train</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { label: 'Memory',    color: '#818CF8' },
                  { label: 'Focus',     color: '#67E8F9' },
                  { label: 'Reaction',  color: '#FCA5A5' },
                  { label: 'Pattern',   color: '#F9A8D4' },
                ].map(({ label, color }) => (
                  <span key={label} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', color, background: `${color}18` }}>
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Start button */}
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 0 32px rgba(124,58,237,0.5)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onStart(selected, videoUrl)}
              style={{
                marginTop: '14px',
                width: '100%',
                padding: '14px',
                borderRadius: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                fontSize: '15px', fontWeight: 800, color: '#fff',
                background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
                boxShadow: '0 0 24px rgba(124,58,237,0.35)',
                border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.01em',
              }}
            >
              <Play size={18} />
              Start Game
              <ChevronRight size={16} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
