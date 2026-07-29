import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, Clock, Gauge, Mic, MicOff, SlidersHorizontal, Timer, Upload, Video, Volume2, VolumeX, Wind, X } from 'lucide-react'
import type { Difficulty, GameConfig } from '../types'
import {
  COLORS, DEFAULT_SWITCH_MS, DIFFICULTY_PRESETS, DIFF_META,
  MAX_DURATION, MAX_RISE_SPEED, MAX_SHAPES, MAX_SIZE, MAX_SPAWN_MS, MAX_SWITCH_MS,
  MIN_DURATION, MIN_RISE_SPEED, MIN_SHAPES, MIN_SIZE, MIN_SPAWN_MS, MIN_SWITCH_MS,
  FINISHES, SHAPES, buildConfig, loadPrefs,
} from '../types'
import { ShapeGlyph } from './ShapeGlyph'
import { LANGUAGE_PACKS, packCoverage } from '../voice'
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
  const [shapeCount, setShapeCount] = useState(saved.shapeCount)
  const [voice, setVoice] = useState(saved.voice)
  const [voiceLang, setVoiceLang] = useState(saved.voiceLang)
  const fileRef = useRef<HTMLInputElement>(null)

  const voiceSupported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window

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
    onStart(buildConfig(difficulty, { duration, switchMs, spawnMs, riseSpeed, size, shapeCount, sound, voice: voice && voiceSupported, voiceLang }), videoUrl)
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', height: '64px' }}>
            {[SHAPES[1], SHAPES[3], SHAPES[4]].map((sh, i) => (
              <motion.div
                key={sh.id}
                animate={{ y: [0, -9, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
              >
                <ShapeGlyph shape={sh} color={COLORS[i]} size={46} gradientId={`hero-${sh.id}`} />
              </motion.div>
            ))}
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Balloon Game
            </h1>
            <p style={{ fontSize: '14px', lineHeight: 1.65, color: 'rgba(255,255,255,0.55)', maxWidth: '480px' }}>
              Every figure is three things at once — <strong style={{ color: '#FAFAFA', fontWeight: 800 }}>shape</strong>,{' '}
              <strong style={{ color: '#FAFAFA', fontWeight: 800 }}>colour</strong> and{' '}
              <strong style={{ color: '#FAFAFA', fontWeight: 800 }}>finish</strong>. The bar at the bottom names one of
              them. Take only the figures that match all three; two out of three is a different object, not a near miss.
              The bar changes every {Math.round(DEFAULT_SWITCH_MS / 1000)} seconds.
            </p>

            {/* the point the whole game turns on, spelled out */}
            <div style={{ marginTop: '12px', padding: '12px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', maxWidth: '480px' }}>
              <p style={{ fontSize: '12px', lineHeight: 1.7, color: 'rgba(255,255,255,0.5)' }}>
                A <strong style={{ color: '#FCA5A5', fontWeight: 800 }}>Matte Red Triangle</strong> is not a{' '}
                <strong style={{ color: '#FCA5A5', fontWeight: 800 }}>Shiny Red Triangle</strong>, and neither is a{' '}
                <strong style={{ color: '#FCA5A5', fontWeight: 800 }}>Transparent Red Triangle</strong>.
                Same shape, same colour, three separate objects.
              </p>
            </div>
          </div>

          {/* the two attributes, side by side, so the difference is learned before it counts */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {FINISHES.map((f, i) => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '8px 15px 8px 9px', borderRadius: '11px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
                <ShapeGlyph shape={SHAPES[2]} color={COLORS[0]} size={30} finish={f.id} gradientId={`attr-${i}`} />
                <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.3 }}>
                  <span style={{ fontSize: '13px', fontWeight: 800, color: '#FAFAFA' }}>{f.label}</span>
                  <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{f.hint}</span>
                </span>
              </div>
            ))}
          </div>

          {/* the full shape vocabulary, so nobody meets a heptagon cold */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px', justifyContent: 'center', maxWidth: '540px' }}>
            {SHAPES.map(sh => (
              <div key={sh.id} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '5px 11px 5px 8px', borderRadius: '99px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)' }}>
                <div style={{ width: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ShapeGlyph shape={sh} color={COLORS[0]} size={18} gradientId={`legend-${sh.id}`} outlineOnly />
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>
                  {sh.label}{sh.sides > 0 && <span style={{ color: 'rgba(255,255,255,0.3)' }}> · {sh.sides}</span>}
                </span>
              </div>
            ))}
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
                    <p style={{ fontSize: '14px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{cfg.label}</p>
                    <span style={{ fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', padding: '2px 7px', borderRadius: '99px', color: s.color, background: `${s.color}18` }}>{cfg.xpMultiplier}× XP</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: s.color }}>{cfg.adds}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                      <Timer size={10} /> {cfg.switchMs / 1000}s target swap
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
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>Choose the shapes, the swap interval and the speed</p>
              </div>
              <ChevronRight size={16} color="#A78BFA" style={{ transform: showCustom ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {showCustom && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} style={{ overflow: 'hidden' }}>
                <div style={{ padding: '4px 20px 20px', display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ height: '2px' }} />
                  <Slider label="Round length"      value={duration}  min={MIN_DURATION}   max={MAX_DURATION}   step={10}  suffix="s"    onChange={setDuration} />
                  <Slider label="Shapes in play"    value={shapeCount} min={MIN_SHAPES}    max={MAX_SHAPES}     step={1}   suffix=""     onChange={setShapeCount} />
                  <Slider label="Target swaps every" value={switchMs}  min={MIN_SWITCH_MS}  max={MAX_SWITCH_MS}  step={500} suffix="ms"   onChange={setSwitchMs} />
                  <Slider label="Spawn interval"    value={spawnMs}   min={MIN_SPAWN_MS}   max={MAX_SPAWN_MS}   step={50}  suffix="ms"   onChange={setSpawnMs} />
                  <Slider label="Rise speed"        value={riseSpeed} min={MIN_RISE_SPEED} max={MAX_RISE_SPEED} step={10}  suffix=" px/s" onChange={setRiseSpeed} />
                  <Slider label="Mark size"         value={size}      min={MIN_SIZE}       max={MAX_SIZE}       step={2}   suffix="px"   onChange={setSize} />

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
          Tap sounds {sound ? 'on' : 'off'}
        </motion.button>

        {/* Voice */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', overflow: 'hidden', background: 'rgba(255,255,255,0.03)', border: `1px solid ${voice && voiceSupported ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
          <button
            onClick={() => voiceSupported && setVoice(v => !v)}
            disabled={!voiceSupported}
            aria-pressed={voice && voiceSupported}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px',
              background: 'none', border: 'none', textAlign: 'left',
              cursor: voiceSupported ? 'pointer' : 'not-allowed',
              color: voice && voiceSupported ? '#34D399' : 'rgba(255,255,255,0.5)',
              fontSize: '12px', fontWeight: 600,
              opacity: voiceSupported ? 1 : 0.55,
            }}
          >
            {voice && voiceSupported ? <Mic size={14} /> : <MicOff size={14} />}
            <span style={{ flex: 1 }}>
              {voiceSupported
                ? <>Say the mark out loud {voice ? '· on' : '· off'}</>
                : <>Voice needs Chrome or Edge</>}
            </span>
            {voiceSupported && <span style={{ fontSize: '11px', fontWeight: 800 }}>{voice ? 'ON' : 'OFF'}</span>}
          </button>

          {voice && voiceSupported && (
            <div style={{ padding: '0 16px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={{ fontSize: '11px', lineHeight: 1.6, color: 'rgba(255,255,255,0.45)' }}>
                Speak the figure — “matte red triangle”. Colour and shape are enough to aim; add the finish to be exact. The nearest one to the line goes. Say it inside a sentence and
                the rest is ignored, so “hello, red square” works and “hello” on its own does nothing.
                Name something that is not in the air and it costs −5, same as taking the wrong mark. Tapping keeps working, and what the
                microphone hears is shown on screen so a mishearing is never a mystery.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '156px', overflowY: 'auto' }}>
                {LANGUAGE_PACKS.map(l => {
                  const cov = packCoverage(l)
                  const on = voiceLang === l.code
                  return (
                    <button
                      key={l.code}
                      onClick={() => setVoiceLang(l.code)}
                      aria-pressed={on}
                      title={`${cov.have} of ${cov.total} terms${l.verified ? '' : ' · wording not checked by a native speaker'}`}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        padding: '6px 11px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 700,
                        background: on ? 'rgba(52,211,153,0.16)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${on ? 'rgba(52,211,153,0.4)' : 'rgba(255,255,255,0.09)'}`,
                        color: on ? '#34D399' : 'rgba(255,255,255,0.55)',
                      }}
                    >
                      <span dir={l.rtl ? 'rtl' : 'ltr'}>{l.label}</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: on ? 'rgba(52,211,153,0.7)' : 'rgba(255,255,255,0.28)' }}>
                        {cov.have}/{cov.total}{l.verified ? '' : ' ?'}
                      </span>
                    </button>
                  )
                })}
              </div>
              <p style={{ fontSize: '10px', lineHeight: 1.6, color: 'rgba(255,255,255,0.32)' }}>
                The count is how many of the 17 words that language names. A missing word simply never matches — it is
                left out rather than guessed, because a wrong word fails silently. “?” marks wording no native speaker
                has checked yet. Which languages the microphone itself handles is up to the browser.
              </p>
            </div>
          )}
        </motion.div>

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
              <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 1 }} />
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
          <Gauge size={11} /> +10 when shape, colour and finish all match · −5 for anything else · letting one slip past costs nothing
          <span style={{ opacity: 0.6 }}>·</span>
          <Clock size={11} /> Esc to pause
        </motion.p>
      </motion.div>
    </div>
  )
}
