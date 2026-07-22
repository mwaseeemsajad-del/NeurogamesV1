import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, CornerDownLeft, Delete, Mic, MicOff, Trash2 } from 'lucide-react'
import type { GameConfig } from '../types'
import { COLORS, COLOR_BY_ID } from '../types'
import { useColorSpeech } from '../useColorSpeech'

interface Props {
  config: GameConfig
  targetLength: number
  round: number
  totalRounds: number
  paused: boolean
  onInputFeedback?: (colorId: string) => void
  onSubmit: (input: string[], responseTimes: number[]) => void
}

export function RecallScreen({ config, targetLength, round, totalRounds, paused, onInputFeedback, onSubmit }: Props) {
  const [input, setInput] = useState<string[]>([])
  const timesRef = useRef<number[]>([])
  const lastEventRef = useRef(performance.now())
  const submittedRef = useRef(false)
  const inputRef = useRef<string[]>([])
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const canTouch = config.inputMethod !== 'voice'
  const voiceActive = config.inputMethod !== 'touch'
  const langKey = config.voiceLang.startsWith('es') ? 'es' : 'en'

  const submit = useCallback((finalInput: string[]) => {
    if (submittedRef.current) return
    submittedRef.current = true
    onSubmit(finalInput, timesRef.current)
  }, [onSubmit])

  const addColor = useCallback((colorId: string) => {
    if (pausedRef.current || submittedRef.current) return
    if (inputRef.current.length >= targetLength) return
    const now = performance.now()
    timesRef.current.push(now - lastEventRef.current)
    lastEventRef.current = now
    const next = [...inputRef.current, colorId]
    inputRef.current = next
    setInput(next)
    onInputFeedback?.(colorId)
    if (next.length === targetLength) {
      setTimeout(() => submit(next), 350)
    }
  }, [targetLength, submit, onInputFeedback])

  const undo = useCallback(() => {
    if (pausedRef.current || submittedRef.current) return
    const next = inputRef.current.slice(0, -1)
    inputRef.current = next
    setInput(next)
  }, [])

  const clear = useCallback(() => {
    if (pausedRef.current || submittedRef.current) return
    inputRef.current = []
    setInput([])
  }, [])

  const { supported, listening, transcript, error, start, stop } = useColorSpeech({
    lang: config.voiceLang,
    onColor: addColor,
  })

  // Voice modes: mic opens automatically when recall starts.
  useEffect(() => {
    if (voiceActive && supported) start()
    return stop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keyboard shortcuts: 1–7 colors, Backspace undo, Enter submit.
  useEffect(() => {
    if (!canTouch) return
    const handler = (e: KeyboardEvent) => {
      const n = Number(e.key)
      if (n >= 1 && n <= COLORS.length) addColor(COLORS[n - 1].id)
      else if (e.key === 'Backspace') { e.preventDefault(); undo() }
      else if (e.key === 'Enter') submit(inputRef.current)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [canTouch, addColor, undo, submit])

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '26px', zIndex: 10, padding: '76px 20px 24px' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '6px' }}>
          Round {round} / {totalRounds}
        </p>
        <p style={{ fontSize: '22px', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
          {voiceActive && !canTouch ? 'Speak the sequence' : 'Reproduce the sequence'}
        </p>
      </div>

      {/* Answer slots */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '80vw' }}>
        {Array.from({ length: targetLength }, (_, i) => {
          const colorId = input[i]
          const color = colorId ? COLOR_BY_ID[colorId] : null
          const isNext = i === input.length
          return (
            <motion.div
              key={i}
              initial={false}
              animate={color ? { scale: [1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.18 }}
              style={{
                width: '34px', height: '34px', borderRadius: '10px',
                background: color ? color.hex : 'rgba(255,255,255,0.04)',
                border: isNext ? '2px solid rgba(232,121,249,0.7)' : '1px solid rgba(255,255,255,0.12)',
                boxShadow: color ? `0 0 12px ${color.glow}` : 'none',
              }}
            />
          )
        })}
      </div>

      {/* Color buttons */}
      {canTouch && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(84px, 1fr))', gap: '10px', width: '100%', maxWidth: '640px' }}>
          {COLORS.map((c, i) => (
            <motion.button
              key={c.id}
              whileHover={{ scale: 1.06, boxShadow: `0 0 28px ${c.glow}` }}
              whileTap={{ scale: 0.93 }}
              onClick={() => addColor(c.id)}
              aria-label={c.label[langKey]}
              style={{
                aspectRatio: '1', borderRadius: '16px', cursor: 'pointer',
                background: c.hex,
                border: '2px solid rgba(255,255,255,0.2)',
                boxShadow: `0 0 16px ${c.glow}`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
                padding: '6px', gap: '2px',
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 800, color: c.text, opacity: 0.75 }}>{c.label[langKey]}</span>
              <span style={{ fontSize: '9px', fontWeight: 700, color: c.text, opacity: 0.45 }}>{i + 1}</span>
            </motion.button>
          ))}
        </div>
      )}

      {/* Voice controls */}
      {voiceActive && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', minHeight: '64px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={listening ? stop : start}
              disabled={!supported}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '99px',
                fontSize: '13px', fontWeight: 800, cursor: supported ? 'pointer' : 'default',
                color: listening ? '#09090F' : 'rgba(255,255,255,0.7)',
                background: listening ? '#34D399' : 'rgba(255,255,255,0.07)',
                border: `1px solid ${listening ? '#34D399' : 'rgba(255,255,255,0.15)'}`,
                boxShadow: listening ? '0 0 24px rgba(52,211,153,0.4)' : 'none',
              }}
            >
              {listening ? <Mic size={15} /> : <MicOff size={15} />}
              {listening ? 'Listening…' : supported ? 'Start microphone' : 'Voice unavailable'}
            </motion.button>
            {listening && (
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.4 }}
                style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#34D399' }}
              />
            )}
          </div>
          {error && <p style={{ fontSize: '11px', color: '#F87171' }}>{error}</p>}
          {transcript && (
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', maxWidth: '420px', textAlign: 'center', fontStyle: 'italic' }}>
              “{transcript.slice(-80)}”
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {canTouch && (
          <>
            <button onClick={undo} disabled={input.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, cursor: input.length ? 'pointer' : 'default', color: input.length ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Delete size={13} /> Undo
            </button>
            <button onClick={clear} disabled={input.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, cursor: input.length ? 'pointer' : 'default', color: input.length ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Trash2 size={13} /> Clear
            </button>
          </>
        )}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => submit(inputRef.current)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 20px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, cursor: 'pointer', color: '#fff', background: 'linear-gradient(135deg, #C026D3, #E879F9)', border: 'none', boxShadow: '0 0 16px rgba(192,38,211,0.3)' }}
        >
          <Check size={13} /> Done <CornerDownLeft size={11} style={{ opacity: 0.6 }} />
        </motion.button>
      </div>

      <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)' }}>
        {input.length} / {targetLength} — unanswered colors count as missed
      </p>
    </div>
  )
}
