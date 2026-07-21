import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { SetupScreen } from './components/SetupScreen'
import { PlayScreen } from './components/PlayScreen'
import { EndScreen } from './components/EndScreen'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import type { Difficulty, GamePhase, GameScore, TrialResult } from './types'
import { EMPTY_SCORE, FALSE_ALARM_PENALTY, computeAccuracy, computeXp } from './types'
import { saveSession } from '@/services/gameStorage'

export default function NeuralRushGame() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [paused, setPaused] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [score, setScore] = useState<GameScore>(EMPTY_SCORE)
  const [runId, setRunId] = useState(0)
  const scoreRef = useRef<GameScore>(EMPTY_SCORE)

  const handleStart = useCallback((diff: Difficulty, vid: string | null) => {
    setDifficulty(diff)
    setVideoUrl(vid)
    setScore(EMPTY_SCORE)
    scoreRef.current = EMPTY_SCORE
    setPaused(false)
    setRunId(r => r + 1) // remounts PlayScreen for a fresh run
    setPhase('playing')
  }, [])

  const handleTrialResult = useCallback((result: TrialResult) => {
    const prev = scoreRef.current
    const correct = result.outcome === 'hit' || result.outcome === 'correctReject'
    const newStreak = correct ? prev.currentStreak + 1 : 0
    const next: GameScore = {
      trialsPlayed: prev.trialsPlayed + 1,
      hits: prev.hits + (result.outcome === 'hit' ? 1 : 0),
      misses: prev.misses + (result.outcome === 'miss' ? 1 : 0),
      correctRejects: prev.correctRejects + (result.outcome === 'correctReject' ? 1 : 0),
      falseAlarms: prev.falseAlarms + (result.outcome === 'falseAlarm' ? 1 : 0),
      points: result.outcome === 'falseAlarm'
        ? Math.max(0, prev.points - FALSE_ALARM_PENALTY)
        : prev.points + result.pointsEarned,
      totalReactionMs: prev.totalReactionMs + (result.reactionMs ?? 0),
      bestMs: result.reactionMs === null
        ? prev.bestMs
        : prev.bestMs === null ? result.reactionMs : Math.min(prev.bestMs, result.reactionMs),
      currentStreak: newStreak,
      longestStreak: Math.max(prev.longestStreak, newStreak),
    }
    scoreRef.current = next
    setScore(next)
  }, [])

  const handleFinish = useCallback(() => {
    const final = scoreRef.current
    saveSession({
      gameId: 'neural-rush',
      gameName: 'Neural Rush',
      score: final.points,
      xpEarned: computeXp(final, difficulty),
      accuracy: computeAccuracy(final),
      difficulty,
      timestamp: Date.now(),
      skills: ['reaction', 'focus'],
    })
    setPhase('ended')
  }, [difficulty])

  const handlePlayAgain = useCallback(() => {
    handleStart(difficulty, videoUrl)
  }, [difficulty, videoUrl, handleStart])

  // Esc pauses mid-game, exits otherwise
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (phase === 'playing' && !paused) setPaused(true)
      else navigate('/games')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate, phase, paused])

  if (phase === 'setup') return <SetupScreen onStart={handleStart} />

  if (phase === 'playing') return (
    <div style={{ position: 'relative' }}>
      <PlayScreen
        key={runId}
        difficulty={difficulty}
        videoUrl={videoUrl}
        paused={paused}
        score={score}
        onTrialResult={handleTrialResult}
        onFinish={handleFinish}
      />
      {!paused && <PauseButton onClick={() => setPaused(true)} />}
      <AnimatePresence>
        {paused && (
          <PauseOverlay
            onResume={() => setPaused(false)}
            onRestart={() => handleStart(difficulty, videoUrl)}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>
    </div>
  )

  if (phase === 'ended') return (
    <EndScreen
      score={score}
      difficulty={difficulty}
      onPlayAgain={handlePlayAgain}
      onExit={() => navigate('/games')}
    />
  )

  return null
}
