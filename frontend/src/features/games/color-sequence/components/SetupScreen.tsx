import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Brain, Clock, Hash, Play, Repeat, Video, X, Upload, Maximize, Minimize,
  MousePointerClick, Mic, Volume2, VolumeX, Languages, Timer,
} from 'lucide-react'
import type { Difficulty, GameConfig, InputMethod, VoiceLang } from '../types'
import {
  COLORS, DIFF_META, DIFFICULTY_PRESETS, MIN_DISPLAY_MS, MIN_INTERVAL_MS,
  MIN_LENGTH, MIN_REPS, buildConfig, loadPrefs,
} from '../types'
import { StatsPanel } from './StatsPanel'
import { YouTubeLinkField } from '../../shared/YouTubeLinkField'
import { parseYouTube } from '../../shared/videoSource'
import { animations } from '@/styles/animations'

const DIFF_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'expert', 'adaptive', 'custom']

interface NumberFieldProps {
  icon: React.ReactNode
  label: string
  hint: string
  value: number
  min: number
  step: number
  onChange: (v: number) => void
}

function NumberField({ icon, label, hint, value, min, step, onChange }: NumberFieldProps) {
  return (
    <div style={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {icon} {label}
        </p>
        <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{hint}</p>
      </div>
      <input
        type="number"
        value={value}
        min={min}
        step={step}
        onChange={e => {
          const n = Number(e.target.value)
          if (Number.isFinite(n)) onChange(Math.max(min, n))
        }}
        style={{
          width: '84px', padding: '8px 10px', borderRadius: '10px', textAlign: 'center',
          fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-display)',
          color: '#FAFAFA', background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.12)', outline: 'none',
        }}
      />
    </div>
  )
}

interface Props {
  onStart: (config: GameConfig, videoUrl: string | null) => void
  voiceSupported: boolean
}

export function SetupScreen({ onStart, voiceSupported }: Props) {
  const prefs = useRef(loadPrefs()).current
  const [difficulty, setDifficulty] = useState<Difficulty>(prefs.difficulty)
  const [length, setLength] = useState(prefs.length)
  const [displaySec, setDisplaySec] = useState(prefs.displayMs / 1000)
  const [intervalSec, setIntervalSec] = useState(prefs.intervalMs / 1000)
  const [reps, setReps] = useState(prefs.reps)
  const [inputMethod, setInputMethod] = useState<InputMethod>(prefs.inputMethod)
  const [voiceLang, setVoiceLang] = useState<VoiceLang>(prefs.voiceLang)
  const [sound, setSound] = useState(prefs.sound)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [fullscreen, setFullscreen] = useState(() => document.fullscreenElement !== null)
  const [statsKey, setStatsKey] = useState(0)
  const fileRef = useRef<HTMLInputElement>(null)
  const ownedBlob = useRef<string | null>(null)

  const meta = DIFF_META[difficulty]
  const preview = difficulty === 'custom'
    ? { length, displayMs: displaySec * 1000, reps }
    : { ...DIFFICULTY_PRESETS[difficulty] }
  const voiceActive = inputMethod !== 'touch'

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      setFullscreen(false)
    } else {
      void document.documentElement.requestFullscreen()
      setFullscreen(true)
    }
  }

  /** Only URLs this screen minted may be revoked — never one handed to a game. */
  function chooseVideo(url: string | null, blob: string | null = null) {
    if (ownedBlob.current && ownedBlob.current !== url) URL.revokeObjectURL(ownedBlob.current)
    ownedBlob.current = blob
    setVideoUrl(url)
  }

  function handleFile(file: File) {
    if (!file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    chooseVideo(url, url)
  }

  function start() {
    const config = buildConfig(difficulty, {
      length: Math.max(MIN_LENGTH, Math.round(length)),
      displayMs: Math.max(MIN_DISPLAY_MS, Math.round(displaySec * 1000)),
      intervalMs: Math.max(MIN_INTERVAL_MS, Math.round(intervalSec * 1000)),
      reps: Math.max(MIN_REPS, Math.round(reps)),
      inputMethod,
      voiceLang,
      sound,
    })
    onStart(config, videoUrl)
  }

  return (
    <div style={{ minHeight: '100svh', background: '#09090F', display: 'flex', justifyContent: 'center', padding: '32px 24px' }}>
      <motion.div
        variants={animations.staggerContainer}
        initial="initial"
        animate="animate"
        style={{ width: '100%', maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '18px' }}
      >
        {/* Header */}
        <motion.div variants={animations.slideUp} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', position: 'relative' }}>
          <button
            onClick={toggleFullscreen}
            title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            style={{ position: 'absolute', top: 0, right: 0, width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}
          >
            {fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          </button>
          <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(192,38,211,0.3), rgba(103,232,249,0.2))', border: '1px solid rgba(192,38,211,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(192,38,211,0.2)' }}>
            <Brain size={30} color="#E879F9" />
          </div>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', marginBottom: '6px' }}>
              Color Sequence Memory
            </h1>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(255,255,255,0.4)', maxWidth: '440px' }}>
              Memorize the color sequence, then reproduce the exact order — by tapping or by voice.
              +1 per correct color, −1 per error or omission.
            </p>
          </div>
          {/* Palette preview */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {COLORS.map(c => (
              <span key={c.id} title={c.label.en} style={{ width: '18px', height: '18px', borderRadius: '6px', background: c.hex, boxShadow: `0 0 10px ${c.glow}`, border: '1px solid rgba(255,255,255,0.2)' }} />
            ))}
          </div>
        </motion.div>

        {/* Difficulty */}
        <motion.div variants={animations.staggerContainer} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: '8px' }}>
          {DIFF_ORDER.map(diff => {
            const m = DIFF_META[diff]
            const selected = difficulty === diff
            return (
              <motion.button
                key={diff}
                variants={animations.staggerItem}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setDifficulty(diff)}
                style={{
                  padding: '12px 8px', borderRadius: '12px', cursor: 'pointer', textAlign: 'center',
                  border: `1px solid ${selected ? m.color : 'rgba(255,255,255,0.08)'}`,
                  background: selected ? `${m.color}14` : 'rgba(255,255,255,0.02)',
                  boxShadow: selected ? `0 0 20px ${m.color}30` : 'none',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                  transition: 'border 0.15s, background 0.15s',
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 800, color: selected ? m.color : 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-display)' }}>{m.label}</span>
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)' }}>{m.hint}</span>
              </motion.button>
            )
          })}
        </motion.div>

        {/* Custom settings */}
        {difficulty === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px', overflow: 'hidden' }}
          >
            <NumberField icon={<Hash size={12} color="#A78BFA" />} label="Sequence length" hint={`min ${MIN_LENGTH}, no upper limit`} value={length} min={MIN_LENGTH} step={1} onChange={setLength} />
            <NumberField icon={<Repeat size={12} color="#A78BFA" />} label="Repetitions" hint={`min ${MIN_REPS}, no upper limit`} value={reps} min={MIN_REPS} step={1} onChange={setReps} />
            <NumberField icon={<Clock size={12} color="#A78BFA" />} label="Display time (s)" hint="per color · min 0.1s" value={displaySec} min={MIN_DISPLAY_MS / 1000} step={0.1} onChange={setDisplaySec} />
            <NumberField icon={<Timer size={12} color="#A78BFA" />} label="Interval (s)" hint="gap between colors · min 0s" value={intervalSec} min={0} step={0.05} onChange={setIntervalSec} />
          </motion.div>
        )}

        {/* Input method */}
        <motion.div variants={animations.slideUp} style={{ borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>Input Method</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {([
              { id: 'touch', label: 'Mouse / Touch', icon: MousePointerClick },
              { id: 'voice', label: 'Voice', icon: Mic },
              { id: 'both', label: 'Both', icon: Languages },
            ] as { id: InputMethod; label: string; icon: typeof Mic }[]).map(({ id, label, icon: Icon }) => {
              const selected = inputMethod === id
              return (
                <motion.button
                  key={id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setInputMethod(id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 16px', borderRadius: '10px',
                    fontSize: '13px', fontWeight: 700, cursor: 'pointer',
                    color: selected ? '#09090F' : 'rgba(255,255,255,0.5)',
                    background: selected ? '#E879F9' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${selected ? '#E879F9' : 'rgba(255,255,255,0.09)'}`,
                    boxShadow: selected ? '0 0 16px rgba(232,121,249,0.3)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  <Icon size={14} /> {label}
                </motion.button>
              )
            })}
          </div>

          {voiceActive && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>Voice language:</p>
              {([
                { id: 'en-US', label: 'English' },
                { id: 'es-ES', label: 'Español' },
              ] as { id: VoiceLang; label: string }[]).map(({ id, label }) => {
                const selected = voiceLang === id
                return (
                  <button
                    key={id}
                    onClick={() => setVoiceLang(id)}
                    style={{
                      padding: '5px 12px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, cursor: 'pointer',
                      color: selected ? '#67E8F9' : 'rgba(255,255,255,0.4)',
                      background: selected ? 'rgba(103,232,249,0.1)' : 'transparent',
                      border: `1px solid ${selected ? 'rgba(103,232,249,0.4)' : 'rgba(255,255,255,0.1)'}`,
                    }}
                  >
                    {label}
                  </button>
                )
              })}
              {!voiceSupported && (
                <span style={{ fontSize: '10px', color: '#F87171' }}>⚠ Speech recognition not supported in this browser</span>
              )}
            </div>
          )}
        </motion.div>

        {/* Sound + video row */}
        <motion.div variants={animations.slideUp} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setSound(s => !s)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '12px',
              fontSize: '12px', fontWeight: 700, cursor: 'pointer',
              color: sound ? '#34D399' : 'rgba(255,255,255,0.4)',
              background: sound ? 'rgba(52,211,153,0.08)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${sound ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />} Sound {sound ? 'On' : 'Off'}
          </button>

          <div style={{ flex: 1, minWidth: '220px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', padding: '0 12px', gap: '8px', minHeight: '42px' }}>
            <Video size={13} color="rgba(255,255,255,0.35)" />
            {videoUrl ? (
              <>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#34D399' }}>
                  {parseYouTube(videoUrl) ? '✓ YouTube background ready' : '✓ Background video ready'}
                </span>
                <button onClick={() => chooseVideo(null)} aria-label="Remove background video" style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex' }}><X size={13} /></button>
              </>
            ) : (
              <button onClick={() => fileRef.current?.click()} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', fontSize: '11px' }}>
                <Upload size={12} /> Background video (optional)
              </button>
            )}
            <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
          </div>
        </motion.div>

        {/* YouTube background */}
        <motion.div variants={animations.slideUp}>
          <YouTubeLinkField accent="#C026D3" onAccept={link => chooseVideo(link)} />
        </motion.div>

        {/* Start */}
        <motion.button
          variants={animations.slideUp}
          whileHover={{ scale: 1.02, boxShadow: '0 0 32px rgba(192,38,211,0.35)' }}
          whileTap={{ scale: 0.97 }}
          onClick={start}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '15px', borderRadius: '14px', fontSize: '15px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #C026D3, #E879F9)', boxShadow: '0 0 24px rgba(192,38,211,0.3)', border: 'none', cursor: 'pointer' }}
        >
          <Play size={17} />
          Start — {preview.length} colors · {preview.reps} reps · {(preview.displayMs / 1000).toFixed(1)}s each
          {difficulty === 'adaptive' ? ' · adapts to you' : ''}
        </motion.button>

        <motion.p variants={animations.fadeIn} style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)', marginTop: '-6px' }}>
          Keys 1–7 select colors · Backspace undoes · Enter submits · Esc pauses · {meta.label} preset
        </motion.p>

        {/* Stats dashboard */}
        <StatsPanel refreshKey={statsKey} onCleared={() => setStatsKey(k => k + 1)} />
      </motion.div>
    </div>
  )
}
