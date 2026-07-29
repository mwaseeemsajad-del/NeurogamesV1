import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ShapeMark } from './components/ShapeMark'
import { CountdownOverlay } from './components/CountdownOverlay'
import { EndScreen } from './components/EndScreen'
import { GameHUD } from './components/GameHUD'
import { PopBurst } from './components/PopBurst'
import type { Burst } from './components/PopBurst'
import { SetupScreen } from './components/SetupScreen'
import { TargetBar } from './components/TargetBar'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import { VideoBackdrop } from '../shared/VideoBackdrop'
import { useVoiceCommands } from '../shared/useVoiceCommands'
import type { VoicePhrase } from '../shared/useVoiceCommands'
import { VoiceTranscript } from './components/VoiceTranscript'
import type { VoiceEcho } from './components/VoiceTranscript'
import { REQUIRED_SLOTS, SLOT_OF, packFor, pickSpokenMark, readPhrase } from './voice'
import type { Balloon as MarkData, GameConfig, GamePhase, GameScore, Target } from './types'
import { DeadlineLine } from './components/DeadlineLine'
import {
  DEADLINE_Y, EMPTY_SCORE, ESCAPE_MARGIN, PENALTY_WRONG_COLOR,
  computeAccuracy, computeXp, makeBalloon, matchesTarget, popValue,
  randomTarget, resetBalloonIds, savePrefs,
} from './types'
import { saveSession } from '@/services/gameStorage'

/** how long a popped balloon stays mounted so its burst can play out */
const POP_LINGER_MS = 260

function useSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null)
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  return useCallback((freq: number, durMs: number, type: OscillatorType = 'sine', gainPeak = 0.09) => {
    if (!enabledRef.current) return
    try {
      ctxRef.current ??= new AudioContext()
      const ctx = ctxRef.current
      const t0 = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, t0)
      gain.gain.setValueAtTime(0.0001, t0)
      gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + durMs / 1000 + 0.05)
    } catch {
      /* audio unavailable — stay silent */
    }
  }, [])
}



export default function BalloonGame() {
  const navigate = useNavigate()

  const [phase, setPhase] = useState<GamePhase>('setup')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [score, setScore] = useState<GameScore>(EMPTY_SCORE)
  const [target, setTarget] = useState<Target>({ colorId: 'red', shapeId: 'circle', finish: 'shiny' })
  const [switchIndex, setSwitchIndex] = useState(0)
  const [bursts, setBursts] = useState<Burst[]>([])
  const [soundOn, setSoundOn] = useState(true)
  const [fullscreen, setFullscreen] = useState(() => document.fullscreenElement !== null)
  const [, forceRender] = useState(0)

  const arenaRef = useRef<HTMLDivElement>(null)
  const balloonsRef = useRef<MarkData[]>([])
  const elRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const animRef = useRef(0)
  const lastTsRef = useRef(0)
  const clockRef = useRef(0)          // seconds of play, drives balloon sway
  const spawnAccRef = useRef(0)
  const phaseRef = useRef<GamePhase>('setup')
  const configRef = useRef<GameConfig | null>(null)
  const scoreRef = useRef<GameScore>(EMPTY_SCORE)
  const targetRef = useRef<Target>({ colorId: 'red', shapeId: 'circle', finish: 'shiny' })
  const remainingRef = useRef(0)
  const startedAtRef = useRef(0)
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const switchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const burstIdRef = useRef(1)

  const playTone = useSound(soundOn)

  const registerRef = useCallback((id: number, el: HTMLDivElement | null) => {
    if (el) elRefs.current.set(id, el)
    else elRefs.current.delete(id)
  }, [])

  const dropBurst = useCallback((id: number) => {
    setBursts(list => list.filter(b => b.id !== id))
  }, [])

  const stopTimers = useCallback(() => {
    if (tickTimerRef.current) { clearInterval(tickTimerRef.current); tickTimerRef.current = null }
    if (switchTimerRef.current) { clearInterval(switchTimerRef.current); switchTimerRef.current = null }
  }, [])

  /* ── End of round ────────────────────────────────────────── */
  const endGame = useCallback(() => {
    cancelAnimationFrame(animRef.current)
    stopTimers()
    phaseRef.current = 'ended'

    // clear the sky — leftover balloons would otherwise sit frozen behind the
    // end screen and cut across the stat cards
    balloonsRef.current = []
    elRefs.current.clear()
    setBursts([])

    const cfg = configRef.current
    const s = scoreRef.current
    if (cfg) {
      saveSession({
        gameId: 'balloon-game',
        gameName: 'Balloon Game',
        score: s.points,
        xpEarned: computeXp(s, cfg.difficulty),
        accuracy: computeAccuracy(s),
        difficulty: cfg.difficulty,
        timestamp: Date.now(),
        skills: ['focus', 'reaction', 'pattern'],
        mistakes: s.wrongColor,
        durationSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
      })
    }
    setPhase('ended')
  }, [stopTimers])

  /* ── Animation loop ──────────────────────────────────────── */
  const loop = useCallback((ts: number) => {
    if (phaseRef.current !== 'playing') return

    const cfg = configRef.current
    const arena = arenaRef.current
    if (!cfg || !arena) { animRef.current = requestAnimationFrame(loop); return }

    const dt = Math.min((ts - (lastTsRef.current || ts)) / 1000, 0.05)
    lastTsRef.current = ts
    clockRef.current += dt

    const { width, height } = arena.getBoundingClientRect()
    let listChanged = false

    // spawn
    spawnAccRef.current += dt * 1000
    while (spawnAccRef.current >= cfg.spawnMs) {
      spawnAccRef.current -= cfg.spawnMs
      balloonsRef.current.push(makeBalloon(cfg, width, height, targetRef.current))
      listChanged = true
    }

    const now = Date.now()
    let gotAwayThisFrame = 0
    const survivors: MarkData[] = []

    for (const original of balloonsRef.current) {
      let b = original

      if (b.popped) {
        if (now - b.poppedAt > POP_LINGER_MS) { elRefs.current.delete(b.id); listChanged = true; continue }
        survivors.push(b)
        continue
      }

      b.y -= b.vy * dt

      // Line crossing, evaluated once against the colour wanted at that instant.
      // A wanted balloon starts fading; anything else drifts on unchanged.
      // Neither costs anything — the line only tells you what slipped past.
      if (!b.crossed && b.y <= DEADLINE_Y) {
        b.crossed = true
        if (matchesTarget(b, targetRef.current)) {
          // Fresh object, not a mutation: ShapeMark is memoised on prop identity,
          // so an in-place state flip would never reach the DOM.
          b = { ...b, state: 'fading' }
          gotAwayThisFrame++
          listChanged = true
        }
      }

      const x = b.baseX + Math.sin(clockRef.current * b.swayFreq + b.swayPhase) * b.swayAmp
      const el = elRefs.current.get(b.id)
      if (el) el.style.transform = `translate3d(${x - b.width / 2}px, ${b.y}px, 0)`

      if (b.y + b.height < -ESCAPE_MARGIN) {
        elRefs.current.delete(b.id)
        listChanged = true
        continue
      }
      survivors.push(b)
    }

    balloonsRef.current = survivors

    if (gotAwayThisFrame > 0) {
      const s = scoreRef.current
      const next = { ...s, gotAway: s.gotAway + gotAwayThisFrame }
      scoreRef.current = next
      setScore(next)
    }
    if (listChanged) forceRender(n => n + 1)

    animRef.current = requestAnimationFrame(loop)
  }, [])

  /* ── Timers ──────────────────────────────────────────────── */
  const startTimers = useCallback(() => {
    const cfg = configRef.current
    if (!cfg) return

    tickTimerRef.current = setInterval(() => {
      remainingRef.current -= 1
      setTimeLeft(Math.max(0, remainingRef.current))
      if (remainingRef.current <= 0) endGame()
    }, 1000)

    switchTimerRef.current = setInterval(() => {
      const next = randomTarget(cfg, targetRef.current)
      targetRef.current = next
      setTarget(next)
      setSwitchIndex(i => i + 1)
    }, cfg.switchMs)
  }, [endGame])

  /* ── Start / restart ─────────────────────────────────────── */
  const handleStart = useCallback((cfg: GameConfig, vid: string | null) => {
    savePrefs(cfg)
    cancelAnimationFrame(animRef.current)
    stopTimers()

    configRef.current = cfg
    scoreRef.current = EMPTY_SCORE
    remainingRef.current = cfg.duration
    spawnAccRef.current = 0
    clockRef.current = 0
    lastTsRef.current = 0
    elRefs.current.clear()
    balloonsRef.current = []
    resetBalloonIds()

    const first = randomTarget(cfg)
    targetRef.current = first

    setConfig(cfg)
    setVideoUrl(vid)
    setSoundOn(cfg.sound)
    setScore(EMPTY_SCORE)
    setTimeLeft(cfg.duration)
    setTarget(first)
    setSwitchIndex(0)
    setBursts([])

    phaseRef.current = 'countdown'
    setPhase('countdown')
  }, [stopTimers])

  const onCountdownDone = useCallback(() => {
    phaseRef.current = 'playing'
    setPhase('playing')
    lastTsRef.current = 0
    startedAtRef.current = Date.now()
    animRef.current = requestAnimationFrame(loop)
    startTimers()
  }, [loop, startTimers])

  const restart = useCallback(() => {
    if (configRef.current) handleStart(configRef.current, videoUrl)
  }, [handleStart, videoUrl])

  /* ── Pause / resume ──────────────────────────────────────── */
  const pause = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    cancelAnimationFrame(animRef.current)
    stopTimers()
    phaseRef.current = 'paused'
    setPhase('paused')
  }, [stopTimers])

  const resume = useCallback(() => {
    if (phaseRef.current !== 'paused') return
    phaseRef.current = 'playing'
    setPhase('playing')
    lastTsRef.current = 0
    animRef.current = requestAnimationFrame(loop)
    startTimers()
  }, [loop, startTimers])

  /* ── Popping ─────────────────────────────────────────────── */
  const handlePop = useCallback((id: number) => {
    if (phaseRef.current !== 'playing') return
    const balloon = balloonsRef.current.find(b => b.id === id)
    // a fading balloon has already slipped past — it is out of play
    if (!balloon || balloon.popped || balloon.state === 'fading') return

    const s = scoreRef.current
    let gained: number
    let next: GameScore

    if (matchesTarget(balloon, targetRef.current)) {
      const combo = s.combo + 1
      gained = popValue(combo)
      next = { ...s, popped: s.popped + 1, combo, maxCombo: Math.max(s.maxCombo, combo), points: s.points + gained }
      playTone(combo >= 5 ? 900 : 720, 110, 'triangle')
    } else {
      gained = -PENALTY_WRONG_COLOR
      next = { ...s, wrongColor: s.wrongColor + 1, combo: 0, points: s.points - PENALTY_WRONG_COLOR }
      playTone(180, 220, 'sawtooth', 0.07)
    }

    scoreRef.current = next
    setScore(next)

    // burst where the balloon actually is right now, not where it spawned
    const el = elRefs.current.get(id)
    const arena = arenaRef.current
    let bx = balloon.baseX
    let by = balloon.y + balloon.height / 2
    if (el && arena) {
      const r = el.getBoundingClientRect()
      const a = arena.getBoundingClientRect()
      bx = r.left - a.left + balloon.width / 2
      by = r.top - a.top + balloon.height / 2
    }
    setBursts(list => [...list, { id: burstIdRef.current++, x: bx, y: by, colorId: balloon.colorId, points: gained, size: balloon.width }])

    // new object identity so the memoised ShapeMark re-renders into its popped state
    balloonsRef.current = balloonsRef.current.map(b => (b.id === id ? { ...b, popped: true, poppedAt: Date.now() } : b))
    forceRender(n => n + 1)
  }, [playTone])

  /* ── Voice input ─────────────────────────────────────────── */
  const [echoes, setEchoes] = useState<VoiceEcho[]>([])
  const echoIdRef = useRef(1)

  const voicePack = useMemo(() => packFor(config?.voiceLang ?? 'en-US'), [config?.voiceLang])

  /**
   * The language the figures are *named* in. Tied to the voice language,
   * because the point of showing "círculo rojo mate" is that it is the phrase
   * the microphone is waiting for. With voice off there is nothing to say, so
   * the bar goes back to English.
   */
  const namePack = useMemo(
    () => (config?.voice ? voicePack : packFor('en-US')),
    [config?.voice, voicePack],
  )

  const pushEcho = useCallback((spoken: string[], kind: VoiceEcho['kind']) => {
    const echo: VoiceEcho = { id: echoIdRef.current++, spoken, kind }
    setEchoes(list => [...list, echo].slice(-3))
    window.setTimeout(() => setEchoes(list => list.filter(e => e.id !== echo.id)), 2200)
  }, [])

  /**
   * A spoken phrase chooses which mark to take, and everything it is worth is
   * decided by handlePop, exactly as a finger would be.
   *
   * Words that are not colours or shapes never reach here — "hello" fills no
   * slot, so no phrase fires and nothing happens. Anything wrapped around them
   * is dropped: "hello red its square" arrives as red + square.
   *
   * Naming something that is not in the air costs the same as taking the wrong
   * mark. Only a phrase that actually lands on a mark can pay.
   */
  const handlePhrase = useCallback((phrase: VoicePhrase) => {
    if (phaseRef.current !== 'playing') return
    const spoken = readPhrase(phrase.slots)
    if (!spoken) return

    const id = pickSpokenMark(balloonsRef.current, spoken)
    if (id !== null) {
      handlePop(id)
      pushEcho(phrase.spoken, 'hit')
      return
    }

    const s = scoreRef.current
    const next = { ...s, wrongColor: s.wrongColor + 1, combo: 0, points: s.points - PENALTY_WRONG_COLOR }
    scoreRef.current = next
    setScore(next)
    playTone(180, 220, 'sawtooth', 0.07)
    pushEcho(phrase.spoken, 'miss')
  }, [handlePop, playTone, pushEcho])

  const voice = useVoiceCommands({
    pack: voicePack,
    slotOf: SLOT_OF,
    requiredSlots: REQUIRED_SLOTS,
    onPhrase: handlePhrase,
    enabled: !!config?.voice && phase === 'playing',
  })

  /* ── Fullscreen ──────────────────────────────────────────── */
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      setFullscreen(false)
    } else {
      void document.documentElement.requestFullscreen()
      setFullscreen(true)
    }
  }, [])

  /* ── Escape: pause mid-round, otherwise leave ────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (phaseRef.current === 'playing') pause()
      else if (phaseRef.current === 'paused') resume()
      else if (phaseRef.current === 'setup' || phaseRef.current === 'ended') navigate('/games')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [pause, resume, navigate])

  useEffect(() => () => {
    cancelAnimationFrame(animRef.current)
    if (tickTimerRef.current) clearInterval(tickTimerRef.current)
    if (switchTimerRef.current) clearInterval(switchTimerRef.current)
  }, [])

  if (phase === 'setup' || !config) {
    return <SetupScreen onStart={handleStart} />
  }

  const inRound = phase === 'playing' || phase === 'paused'

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100svh', overflow: 'hidden', background: 'linear-gradient(180deg, #05070E 0%, #09090F 45%, #0B1220 100%)', userSelect: 'none' }}>
      <VideoBackdrop src={videoUrl} />
      {/* ambient tint only when there is no footage to show */}
      {!videoUrl && (
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 100%, rgba(14,165,233,0.10) 0%, rgba(9,9,15,0.72) 60%)', zIndex: 1 }} />
      )}

      {/* Arena — balloons and bursts live here, in arena-local coordinates */}
      <div ref={arenaRef} style={{ position: 'absolute', inset: 0, zIndex: 10, overflow: 'hidden' }}>
        <DeadlineLine colorId={target.colorId} />
        {balloonsRef.current.map(b => (
          <ShapeMark key={b.id} mark={b} registerRef={registerRef} onPop={handlePop} />
        ))}
        {bursts.map(b => <PopBurst key={b.id} burst={b} onDone={dropBurst} />)}
      </div>

      {inRound && (
        <GameHUD
          timeLeft={timeLeft}
          duration={config.duration}
          score={score}
          soundOn={soundOn}
          fullscreen={fullscreen}
          onToggleSound={() => setSoundOn(s => !s)}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      {config.voice && inRound && (
        <VoiceTranscript
          listening={voice.listening}
          transcript={voice.transcript}
          error={voice.supported ? voice.error : 'Voice needs Chrome or Edge — tapping still works'}
          rtl={!!voicePack.rtl}
          echoes={echoes}
        />
      )}

      {(inRound || phase === 'countdown') && (
        <TargetBar target={target} pack={namePack} switchIndex={switchIndex} switchMs={config.switchMs} paused={phase !== 'playing'} />
      )}

      {phase === 'playing' && <PauseButton onClick={pause} />}

      <AnimatePresence>
        {phase === 'countdown' && <CountdownOverlay onDone={onCountdownDone} />}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'paused' && (
          <PauseOverlay onResume={resume} onRestart={restart} onExit={() => navigate('/games')} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'ended' && (
          <EndScreen
            score={score}
            config={config}
            onPlayAgain={restart}
            onChangeSettings={() => { phaseRef.current = 'setup'; setPhase('setup') }}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
