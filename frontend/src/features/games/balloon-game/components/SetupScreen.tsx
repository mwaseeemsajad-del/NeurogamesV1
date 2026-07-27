import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Clock, Gauge, SlidersHorizontal, Timer, Upload, Video, Volume2, VolumeX, Wind, X } from 'lucide-react'
import type { Difficulty, GameConfig } from '../types'
import {
  COLORS, DEFAULT_SWITCH_MS, DIFFICULTY_PRESETS, DIFF_META,
  MAX_DURATION, MAX_RISE_SPEED, MAX_SIZE, MAX_SPAWN_MS, MAX_SWITCH_MS,
  MIN_DURATION, MIN_RISE_SPEED, MIN_SIZE, MIN_SPAWN_MS, MIN_SWITCH_MS,
  buildConfig, loadPrefs,
} from '../types'
import { animations } from '@/styles/animations'

interface Props {
  onStart: (config: GameConfig, videoUrl: string | null) => void
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  suffix: string
  onChange: (v: number) => void
}

function Slider({ label, value, min, max, step, suffix, onChange }: SliderProps) {
  const id = `balloon-${label.replace(/\s+/g, '-').toLowerCase()}`
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <label htmlFor={id} style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.45)' }}>{label}</label>
        <span style={{ fontSize: '12px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#A78BFA' }}>{value}{suffix}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#A78BFA', cursor: 'pointer' }}
      />
    </div>
  )
}

export function SetupScreen({ onStart }: Props) {
  const saved = loadPrefs()
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [showCustom, setShowCustom] = useState(saved.difficulty === 'custom')
  const [sound, setSound] = useState(saved.sound)
  const [duration, setDuration] = useState(saved.duration)
  const [switchMs, setSwitchMs] = useState(saved.switchMs)
  const [spawnMs, setSpawnMs] = useState(saved.spawnMs)
  const [riseSpeed, setRiseSpeed] = useState(saved.riseSpeed)
  const [size, setSize] = useState(saved.size)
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

  function start(difficulty: Difficulty) {
    onStart(buildConfig(difficulty, { duration, switchMs, spawnMs, riseSpeed, size, sound }), videoUrl)
  }

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 110%, rgba(14,165,233,0.14) 0%, #09090F 60%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.div
        variants={animations.staggerContainer}
        initial="initial"
        animate="animate"
        style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '22px' }}
      >
        {/* Header */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '64px' }}>
            {COLORS.map((c, i) => (
              <motion.div
                key={c.id}
                animate={{ y: [0, -9, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
                style={{
                  width: '40px', height: '49px',
                  borderRadius: '50% 50% 48% 52% / 42% 42% 58% 58%',
                  background: `radial-gradient(circle at 33% 27%, ${c.light}, ${c.hex} 48%, ${c.dark})`,
                  boxShadow: `0 0 22px ${c.glow}`,
                }}
              />
            ))}
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Balloon Game
            </h1>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.4)', maxWidth: '420px' }}>
              Balloons drift up the screen in red, blue and green. The bar at the bottom names one colour — pop only that
              colour. The wanted colour swaps every {Math.round(DEFAULT_SWITCH_MS / 1000)} seconds, so keep watching it.
              A wanted balloon that reaches the line near the top goes see-through and drifts away — nothing is lost but
              the points you could have had.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['#67E8F9', 'Focus'], ['#FCA5A5', 'Reaction'], ['#F9A8D4', 'Pattern']].map(([c, n]) => (
              <span key={n} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '99px', color: c, background: `${c}18`, border: `1px solid ${c}25` }}>{n}</span>
            ))}
          </div>
        </motion.div>

        {/* Difficulty cards */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {(Object.keys(DIFFICULTY_PRESETS) as Exclude<Difficulty, 'custom'>[]).map(diff => {
            const cfg = DIFFICULTY_PRESETS[diff]
            const s = DIFF_META[diff]
            return (
              <motion.button
                key={diff}
                variants={animations.staggerItem}
                whileHover={{ scale: 1.02, boxShadow: `0 0 32px ${s.glow}` }}
                whileTap={{ scale: 0.98 }}
                onClick={() => start(diff)}
                style={{ width: '100%', padding: '16px 20px', borderRadius: '16px', border: `1px solid ${s.border}`, background: s.bg, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', textAlign: 'left' }}
              >
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${s.color}18`, border: `1px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: 900, fontFamily: 'var(--font-display)', color: s.color }}>{cfg.duration}s</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{cfg.label}</p>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 7px', borderRadius: '99px', color: s.color, background: `${s.color}18` }}>{cfg.xpMultiplier}× XP</span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Timer size={10} /> {cfg.switchMs / 1000}s colour swap
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Wind size={10} /> {cfg.riseSpeed} px/s
                    </span>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>{cfg.hint}</span>
                  </div>
                </div>
                <ChevronRight size={16} color={s.color} />
              </motion.button>
            )
          })}

          {/* Custom */}
          <motion.div variants={animations.staggerItem} style={{ borderRadius: '16px', border: `1px solid ${DIFF_META.custom.border}`, background: DIFF_META.custom.bg, overflow: 'hidden' }}>
            <button
              onClick={() => setShowCustom(v => !v)}
              aria-expanded={showCustom}
              style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', textAlign: 'left' }}
            >
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <SlidersHorizontal size={17} color="#A78BFA" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '14px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', marginBottom: '4px' }}>Custom</p>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Set the swap interval, rise speed, density and balloon size yourself</p>
              </div>
              <ChevronRight size={16} color="#A78BFA" style={{ transform: showCustom ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {showCustom && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} style={{ overflow: 'hidden' }}>
                <div style={{ padding: '4px 20px 20px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ height: '2px' }} />
                  <Slider label="Round length"      value={duration}  min={MIN_DURATION}   max={MAX_DURATION}   step={10}  suffix="s"    onChange={setDuration} />
                  <Slider label="Colour swaps every" value={switchMs}  min={MIN_SWITCH_MS}  max={MAX_SWITCH_MS}  step={500} suffix="ms"   onChange={setSwitchMs} />
                  <Slider label="Spawn interval"    value={spawnMs}   min={MIN_SPAWN_MS}   max={MAX_SPAWN_MS}   step={50}  suffix="ms"   onChange={setSpawnMs} />
                  <Slider label="Rise speed"        value={riseSpeed} min={MIN_RISE_SPEED} max={MAX_RISE_SPEED} step={10}  suffix=" px/s" onChange={setRiseSpeed} />
                  <Slider label="Balloon size"      value={size}      min={MIN_SIZE}       max={MAX_SIZE}       step={2}   suffix="px"   onChange={setSize} />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => start('custom')}
                    style={{ marginTop: '4px', padding: '12px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#fff', background: 'linear-gradient(135deg, #6D28D9, #A78BFA)', boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}
                  >
                    Start Custom Round
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Sound */}
        <motion.button
          variants={animations.slideUp}
          onClick={() => setSound(s => !s)}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', fontSize: '12px', fontWeight: 600 }}
        >
          {sound ? <Volume2 size={14} color="#34D399" /> : <VolumeX size={14} />}
          Pop sounds {sound ? 'on' : 'off'}
        </motion.button>

        {/* Video upload */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={13} color="rgba(255,255,255,0.35)" />
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Background Video (optional)</p>
            {videoUrl && (
              <button onClick={() => setVideoUrl(null)} aria-label="Remove video" style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center' }}>
                <X size={14} />
              </button>
            )}
          </div>
          {videoUrl ? (
            <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
              <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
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
              style={{ height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer', background: dragging ? 'rgba(14,165,233,0.08)' : 'transparent', transition: 'background 0.15s' }}
            >
              <Upload size={18} color="rgba(255,255,255,0.2)" />
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)' }}>Drop video or click to browse</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </motion.div>

        <motion.p variants={animations.fadeIn} style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <Gauge size={11} /> +10 per correct pop · −5 for a wrong colour · letting one slip past costs nothing
          <span style={{ opacity: 0.6 }}>·</span>
          <Clock size={11} /> Esc to pause
        </motion.p>
      </motion.div>
    </div>
  )
}
