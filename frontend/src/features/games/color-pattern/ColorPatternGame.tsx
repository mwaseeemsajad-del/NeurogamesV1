import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { SetupScreen } from './components/SetupScreen'
import { CountdownOverlay } from './components/CountdownOverlay'
import { GameHUD } from './components/GameHUD'
import { PauseOverlay } from './components/PauseOverlay'
import { EndScreen } from './components/EndScreen'
import type { BallData, Difficulty, GamePhase, GameScore } from './types'
import { BALL_GRADIENTS, DIFFICULTY_CONFIGS } from './types'
import { saveSession } from '@/services/gameStorage'

const BASE_SPEED = 130 // px/s at 1x

function makeBalls(count: number, radius: number, speedMult: number, w: number, h: number): BallData[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2
    const spd = BASE_SPEED * speedMult * (0.7 + Math.random() * 0.6)
    const [from, to] = BALL_GRADIENTS[i % BALL_GRADIENTS.length]
    return {
      id: i + 1,
      x: radius * 2 + Math.random() * (w - radius * 4),
      y: radius * 2 + Math.random() * (h - radius * 4),
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      radius,
      from,
      to,
      clicked: false,
      nextChangeAt: Date.now() + 3000 + Math.random() * 5000,
    }
  })
}

export default function ColorPatternGame() {
  const navigate = useNavigate()

  /* ── Phase & config ──────────────────────────────── */
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [score, setScore] = useState<GameScore>({ correct: 0, incorrect: 0, combo: 0, maxCombo: 0, xpEarned: 0, timeUsed: 0 })
  const [timeLeft, setTimeLeft] = useState(90)
  const [, forceRender] = useState(0) // trigger re-render for ball updates

  /* ── Refs ────────────────────────────────────────── */
  const containerRef = useRef<HTMLDivElement>(null)
  const ballsRef = useRef<BallData[]>([])
  const ballDivRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const animRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const phaseRef = useRef<GamePhase>('setup')
  const scoreRef = useRef<GameScore>({ correct: 0, incorrect: 0, combo: 0, maxCombo: 0, xpEarned: 0, timeUsed: 0 })
  const nextTargetRef = useRef(1)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef<number>(0)
  const diffRef = useRef<Difficulty>('medium')

  /* ── Flash state for wrong click ─────────────────── */
  const [flashRed, setFlashRed] = useState(false)

  /* ── Animation loop ──────────────────────────────── */
  const loop = useCallback((ts: number) => {
    if (phaseRef.current !== 'playing') return

    const dt = Math.min((ts - (lastTimeRef.current || ts)) / 1000, 0.05)
    lastTimeRef.current = ts

    const container = containerRef.current
    if (!container) { animRef.current = requestAnimationFrame(loop); return }
    const { width, height } = container.getBoundingClientRect()

    ballsRef.current.forEach((ball) => {
      if (ball.clicked) return

      // Random direction change
      if (Date.now() > ball.nextChangeAt) {
        const angle = Math.random() * Math.PI * 2
        const spd = Math.hypot(ball.vx, ball.vy)
        ball.vx = Math.cos(angle) * spd
        ball.vy = Math.sin(angle) * spd
        ball.nextChangeAt = Date.now() + 3000 + Math.random() * 5000
      }

      ball.x += ball.vx * dt
      ball.y += ball.vy * dt

      // Bounce
      if (ball.x < ball.radius) { ball.x = ball.radius; ball.vx = Math.abs(ball.vx) }
      if (ball.x > width - ball.radius) { ball.x = width - ball.radius; ball.vx = -Math.abs(ball.vx) }
      if (ball.y < ball.radius) { ball.y = ball.radius; ball.vy = Math.abs(ball.vy) }
      if (ball.y > height - ball.radius) { ball.y = height - ball.radius; ball.vy = -Math.abs(ball.vy) }

      // Direct DOM update (no React re-render)
      const el = ballDivRefs.current.get(ball.id)
      if (el) {
        el.style.left = `${ball.x - ball.radius}px`
        el.style.top  = `${ball.y - ball.radius}px`
      }
    })

    animRef.current = requestAnimationFrame(loop)
  }, [])

  /* ── Start / restart game ────────────────────────── */
  const startGame = useCallback((diff: Difficulty, vid: string | null) => {
    const cfg = DIFFICULTY_CONFIGS[diff]
    setDifficulty(diff)
    setVideoUrl(vid)
    setTimeLeft(cfg.timeLimit)
    setScore({ correct: 0, incorrect: 0, combo: 0, maxCombo: 0, xpEarned: 0, timeUsed: 0 })
    diffRef.current = diff
    nextTargetRef.current = 1
    scoreRef.current = { correct: 0, incorrect: 0, combo: 0, maxCombo: 0, xpEarned: 0, timeUsed: 0 }
    ballDivRefs.current.clear()

    const container = containerRef.current
    const w = container?.getBoundingClientRect().width ?? window.innerWidth
    const h = container?.getBoundingClientRect().height ?? window.innerHeight
    ballsRef.current = makeBalls(cfg.ballCount, cfg.radius, cfg.speedMultiplier, w, h)

    phaseRef.current = 'countdown'
    setPhase('countdown')
  }, [])

  /* ── Phase transition: countdown → playing ────────── */
  const onCountdownDone = useCallback(() => {
    phaseRef.current = 'playing'
    setPhase('playing')
    lastTimeRef.current = 0
    startTimeRef.current = Date.now()
    animRef.current = requestAnimationFrame(loop)

    const cfg = DIFFICULTY_CONFIGS[diffRef.current]
    let remaining = cfg.timeLimit
    timerRef.current = setInterval(() => {
      remaining -= 1
      setTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timerRef.current!)
        endGame()
      }
    }, 1000)

    // force ball divs to appear
    forceRender(n => n + 1)
  }, [loop])

  /* ── End game ────────────────────────────────────── */
  const endGame = useCallback(() => {
    cancelAnimationFrame(animRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
    phaseRef.current = 'ended'
    const timeUsed = Math.round((Date.now() - startTimeRef.current) / 1000)
    const finalScore = { ...scoreRef.current, timeUsed }
    scoreRef.current = finalScore
    setScore(finalScore)
    const cfg = DIFFICULTY_CONFIGS[diffRef.current]
    const total = cfg.ballCount
    const accuracy = total > 0 ? Math.round((finalScore.correct / total) * 100) : 0
    saveSession({
      gameId: 'color-pattern',
      gameName: 'Color Pattern Master',
      score: finalScore.correct * 10 + finalScore.maxCombo * 2,
      xpEarned: Math.round(finalScore.xpEarned * cfg.xpMultiplier),
      accuracy,
      difficulty: diffRef.current,
      timestamp: Date.now(),
      skills: ['memory', 'focus', 'reaction', 'pattern'],
    })
    setPhase('ended')
  }, [])

  /* ── Ball click handler ──────────────────────────── */
  const handleBallClick = useCallback((ballId: number) => {
    if (phaseRef.current !== 'playing') return
    const ball = ballsRef.current.find(b => b.id === ballId)
    if (!ball || ball.clicked) return

    const s = scoreRef.current

    if (ballId === nextTargetRef.current) {
      // Correct!
      ball.clicked = true
      const el = ballDivRefs.current.get(ballId)
      if (el) {
        el.style.transition = 'transform 0.3s ease, opacity 0.3s ease'
        el.style.transform = 'scale(1.4)'
        el.style.opacity = '0'
        setTimeout(() => { el.style.display = 'none' }, 300)
      }

      const newCombo = s.combo + 1
      const xpGain = 10 + newCombo * 2
      const updatedScore: GameScore = {
        ...s,
        correct: s.correct + 1,
        combo: newCombo,
        maxCombo: Math.max(s.maxCombo, newCombo),
        xpEarned: s.xpEarned + xpGain,
        timeUsed: 0,
      }
      scoreRef.current = updatedScore
      nextTargetRef.current = ballId + 1
      setScore({ ...updatedScore })

      // All done?
      const cfg = DIFFICULTY_CONFIGS[diffRef.current]
      if (ball.id === cfg.ballCount) {
        setTimeout(endGame, 400)
      }
    } else {
      // Wrong!
      const newIncorrect = s.incorrect + 1
      const updatedScore: GameScore = {
        ...s,
        incorrect: newIncorrect,
        combo: 0,
        timeUsed: 0,
      }
      scoreRef.current = updatedScore
      setScore({ ...updatedScore })
      setFlashRed(true)
      setTimeout(() => setFlashRed(false), 400)
      if (newIncorrect >= 3) {
        setTimeout(endGame, 500)
      }
    }
  }, [endGame])

  /* ── Pause / resume ──────────────────────────────── */
  const pause = useCallback(() => {
    if (phaseRef.current !== 'playing') return
    cancelAnimationFrame(animRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
    phaseRef.current = 'paused'
    setPhase('paused')
  }, [])

  const resume = useCallback(() => {
    if (phaseRef.current !== 'paused') return
    phaseRef.current = 'playing'
    setPhase('playing')
    lastTimeRef.current = 0
    animRef.current = requestAnimationFrame(loop)

    let remaining = timeLeft
    timerRef.current = setInterval(() => {
      remaining -= 1
      setTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(timerRef.current!)
        endGame()
      }
    }, 1000)
  }, [loop, timeLeft, endGame])

  const restart = useCallback(() => {
    cancelAnimationFrame(animRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
    startGame(diffRef.current, videoUrl)
  }, [startGame, videoUrl])

  /* ── Cleanup on unmount ──────────────────────────── */
  useEffect(() => () => {
    cancelAnimationFrame(animRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  /* ── Keyboard: Escape = pause ─────────────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (phaseRef.current === 'playing') pause() } }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [pause])

  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const balls = ballsRef.current

  /* ── Render ──────────────────────────────────────── */
  if (phase === 'setup') {
    return <SetupScreen onStart={startGame} />
  }

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100vw', height: '100svh', overflow: 'hidden', background: '#09090F', userSelect: 'none' }}
    >
      {/* Video background */}
      {videoUrl && (
        <video
          src={videoUrl}
          autoPlay muted loop playsInline
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.35 }}
        />
      )}
      {/* Dark overlay */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.65)', zIndex: 1 }} />

      {/* Wrong click flash */}
      <AnimatePresence>
        {flashRed && (
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{ position: 'absolute', inset: 0, zIndex: 45, background: 'rgba(248,113,113,0.25)', pointerEvents: 'none' }}
          />
        )}
      </AnimatePresence>

      {/* HUD */}
      {(phase === 'playing' || phase === 'paused') && (
        <GameHUD
          timeLeft={timeLeft}
          score={score}
          difficulty={difficulty}
          totalBalls={cfg.ballCount}
          onPause={pause}
        />
      )}

      {/* Balls */}
      {(phase === 'playing' || phase === 'paused' || phase === 'countdown') && balls.map((ball) => (
        <div
          key={ball.id}
          ref={(el) => { if (el) ballDivRefs.current.set(ball.id, el) }}
          onClick={() => handleBallClick(ball.id)}
          style={{
            position: 'absolute',
            width: ball.radius * 2,
            height: ball.radius * 2,
            left: ball.x - ball.radius,
            top: ball.y - ball.radius,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, ${ball.from}cc, ${ball.to})`,
            border: '1.5px solid rgba(255,255,255,0.28)',
            boxShadow: `0 0 ${ball.radius * 0.6}px ${ball.from}80, inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.2)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: ball.clicked ? 'default' : 'pointer',
            zIndex: 10,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            opacity: ball.clicked ? 0 : 1,
            transition: 'box-shadow 150ms',
          }}
          onMouseEnter={e => {
            if (!ball.clicked) {
              (e.currentTarget as HTMLDivElement).style.boxShadow =
                `0 0 ${ball.radius}px ${ball.from}, inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.2)`
            }
          }}
          onMouseLeave={e => {
            if (!ball.clicked) {
              (e.currentTarget as HTMLDivElement).style.boxShadow =
                `0 0 ${ball.radius * 0.6}px ${ball.from}80, inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.2)`
            }
          }}
        >
          {/* Number */}
          <span style={{
            fontSize: Math.max(11, ball.radius * 0.55),
            fontWeight: 900,
            color: 'rgba(255,255,255,0.9)',
            fontFamily: 'var(--font-display)',
            lineHeight: 1,
            textShadow: '0 1px 4px rgba(0,0,0,0.6)',
            userSelect: 'none',
          }}>
            {ball.id}
          </span>
        </div>
      ))}

      {/* Countdown */}
      <AnimatePresence>
        {phase === 'countdown' && <CountdownOverlay onDone={onCountdownDone} />}
      </AnimatePresence>

      {/* Pause */}
      <AnimatePresence>
        {phase === 'paused' && (
          <PauseOverlay
            onResume={resume}
            onRestart={restart}
            onChangeVideo={() => { restart() }}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>

      {/* End screen */}
      <AnimatePresence>
        {phase === 'ended' && (
          <EndScreen
            score={score}
            difficulty={difficulty}
            totalBalls={cfg.ballCount}
            onPlayAgain={restart}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>

    </div>
  )
}
