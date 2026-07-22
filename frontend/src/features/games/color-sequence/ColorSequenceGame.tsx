import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Maximize, Minimize, Volume2, VolumeX } from 'lucide-react'
import { SetupScreen } from './components/SetupScreen'
import { ShowScreen } from './components/ShowScreen'
import { RecallScreen } from './components/RecallScreen'
import { EndScreen } from './components/EndScreen'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import type { GameConfig, GamePhase, RoundResult, SessionSummary } from './types'
import { adaptLength, makeSequence, savePrefs, scoreRound, summarize } from './types'
import { addColorSession } from './stats'
import { saveSession } from '@/services/gameStorage'

const FEEDBACK_MS = 1500

function useSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  return useCallback((freq: number, durMs: number, delayMs = 0, type: OscillatorType = 'sine') => {
    if (!enabledRef.current) return
    try {
      ctxRef.current ??= new AudioContext()
      const ctx = ctxRef.current
      const t0 = ctx.currentTime + delayMs / 1000
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + durMs / 1000 + 0.05)
    } catch {
      /* audio unavailable — stay silent */
    }
  }, [])
}

export default function ColorSequenceGame() {
  const navigate = useNavigate()

  const [phase, setPhase] = useState<GamePhase>('setup')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [round, setRound] = useState(0)          // 0-based
  const [sequence, setSequence] = useState<string[]>([])
  const [lastRound, setLastRound] = useState<RoundResult | null>(null)
  const [summary, setSummary] = useState<SessionSummary | null>(null)
  const [soundOn, setSoundOn] = useState(true)
  const [fullscreen, setFullscreen] = useState(() => document.fullscreenElement !== null)

  const roundsRef = useRef<RoundResult[]>([])
  const lengthRef = useRef(0)                    // adaptive current length
  const startedAtRef = useRef(0)
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const playTone = useSound(soundOn)

  const voiceSupported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window

  const beginRound = useCallback((index: number) => {
    setRound(index)
    setSequence(makeSequence(lengthRef.current))
    setLastRound(null)
    setPhase('show')
  }, [])

  const handleStart = useCallback((cfg: GameConfig, vid: string | null) => {
    savePrefs(cfg)
    setConfig(cfg)
    setVideoUrl(vid)
    setSoundOn(cfg.sound)
    setPaused(false)
    setSummary(null)
    roundsRef.current = []
    lengthRef.current = cfg.length
    startedAtRef.current = Date.now()
    beginRound(0)
  }, [beginRound])

  const endSession = useCallback((cfg: GameConfig) => {
    const s = summarize(roundsRef.current)
    setSummary(s)
    addColorSession(cfg, s)
    saveSession({
      gameId: 'color-sequence',
      gameName: 'Color Sequence Memory',
      score: s.score,
      xpEarned: s.correct * 10 + s.perfectRounds * 20,
      accuracy: s.maxScore > 0 ? Math.round((s.correct / s.maxScore) * 100) : 0,
      difficulty: cfg.difficulty,
      timestamp: Date.now(),
      skills: ['memory', 'pattern', 'focus'],
      mistakes: s.incorrect + s.missed,
      durationSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
    })
    setPhase('ended')
  }, [])

  const handleRecallSubmit = useCallback((input: string[], responseTimes: number[]) => {
    if (!config) return
    const result = scoreRound(sequence, input.slice(0, sequence.length), responseTimes)
    roundsRef.current = [...roundsRef.current, result]
    setLastRound(result)

    if (result.perfect) {
      playTone(660, 120); playTone(830, 120, 110); playTone(990, 200, 220)
    } else if (result.points > 0) {
      playTone(660, 150)
    } else {
      playTone(200, 260, 0, 'sawtooth')
    }

    if (config.difficulty === 'adaptive') {
      lengthRef.current = adaptLength(lengthRef.current, result)
    }

    setPhase('feedback')
    feedbackTimer.current = setTimeout(() => {
      if (round + 1 >= config.reps) endSession(config)
      else beginRound(round + 1)
    }, FEEDBACK_MS)
  }, [config, sequence, round, playTone, beginRound, endSession])

  const restart = useCallback(() => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current)
    if (config) handleStart(config, videoUrl)
  }, [config, videoUrl, handleStart])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      setFullscreen(false)
    } else {
      void document.documentElement.requestFullscreen()
      setFullscreen(true)
    }
  }, [])

  /* Esc pauses mid-round, exits elsewhere. */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if ((phase === 'show' || phase === 'recall') && !paused) setPaused(true)
      else if (paused) setPaused(false)
      else if (phase === 'setup' || phase === 'ended') navigate('/games')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [phase, paused, navigate])

  useEffect(() => () => { if (feedbackTimer.current) clearTimeout(feedbackTimer.current) }, [])

  if (phase === 'setup' || !config) {
    return <SetupScreen onStart={handleStart} voiceSupported={voiceSupported} />
  }

  const score = roundsRef.current.reduce((s, r) => s + r.points, 0)
  const progress = Math.min(1, (round + (phase === 'feedback' ? 1 : 0)) / config.reps)
  const inRound = phase === 'show' || phase === 'recall'

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', overflow: 'hidden', background: '#09090F', userSelect: 'none' }}>
      {videoUrl && (
        <video
          src={videoUrl}
          autoPlay muted loop playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.35 }}
        />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.7)', zIndex: 1 }} />

      {/* HUD */}
      {(inRound || phase === 'feedback') && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Repetition</span>
            <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#FAFAFA' }}>{Math.min(round + 1, config.reps)} / {config.reps}</span>
          </div>
          <div style={{ flex: 1, maxWidth: '360px', margin: '0 auto' }}>
            <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <motion.div
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.4 }}
                style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg, #C026D3, #E879F9)' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'flex-end', marginRight: '4px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>Score</span>
              <span style={{ fontSize: '15px', fontWeight: 900, fontFamily: 'var(--font-display)', color: score >= 0 ? '#34D399' : '#F87171' }}>{score}</span>
            </div>
            <button onClick={() => setSoundOn(s => !s)} title="Sound" style={{ width: '32px', height: '32px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
              {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            </button>
            <button onClick={toggleFullscreen} title="Fullscreen" style={{ width: '32px', height: '32px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', cursor: 'pointer' }}>
              {fullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
            </button>
          </div>
        </div>
      )}

      {phase === 'show' && (
        <ShowScreen
          sequence={sequence}
          config={config}
          round={round + 1}
          totalRounds={config.reps}
          paused={paused}
          onColorShown={() => playTone(520, 70)}
          onDone={() => setPhase('recall')}
        />
      )}

      {phase === 'recall' && (
        <RecallScreen
          key={round}
          config={config}
          targetLength={sequence.length}
          round={round + 1}
          totalRounds={config.reps}
          paused={paused}
          onInputFeedback={() => playTone(440, 60)}
          onSubmit={handleRecallSubmit}
        />
      )}

      {/* Round feedback */}
      <AnimatePresence>
        {phase === 'feedback' && lastRound && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'absolute', inset: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <motion.div
              initial={{ scale: 0.85, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              style={{ textAlign: 'center', padding: '32px 44px', borderRadius: '22px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)' }}
            >
              {lastRound.perfect && <p style={{ fontSize: '13px', fontWeight: 800, color: '#34D399', letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: '6px' }}>★ Perfect</p>}
              <p style={{ fontSize: '52px', fontWeight: 900, fontFamily: 'var(--font-display)', lineHeight: 1, color: lastRound.points >= 0 ? '#34D399' : '#F87171' }}>
                {lastRound.points >= 0 ? '+' : ''}{lastRound.points}
              </p>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '10px' }}>
                {lastRound.correct} correct · {lastRound.incorrect} wrong · {lastRound.missed} missed
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {inRound && !paused && <PauseButton onClick={() => setPaused(true)} />}

      <AnimatePresence>
        {paused && (
          <PauseOverlay
            onResume={() => setPaused(false)}
            onRestart={restart}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'ended' && summary && (
          <EndScreen
            summary={summary}
            config={config}
            onPlayAgain={restart}
            onChangeSettings={() => setPhase('setup')}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
