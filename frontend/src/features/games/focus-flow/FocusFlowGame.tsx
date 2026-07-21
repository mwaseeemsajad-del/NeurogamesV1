import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { SetupScreen } from './components/SetupScreen'
import { ArenaScreen } from './components/ArenaScreen'
import { FeedbackScreen } from './components/FeedbackScreen'
import { EndScreen } from './components/EndScreen'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import type { Difficulty, GamePhase, GameScore, RoundResult } from './types'
import { DIFFICULTY_CONFIGS, EMPTY_SCORE, MAX_FAILED } from './types'
import { saveSession } from '@/services/gameStorage'

export default function FocusFlowGame() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [paused, setPaused] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [round, setRound] = useState(1)
  const [runId, setRunId] = useState(0) // bumped per game start so the arena remounts even on round 1 restarts
  const [score, setScore] = useState<GameScore>(EMPTY_SCORE)
  const [lastResult, setLastResult] = useState<RoundResult | null>(null)
  const [gameOverReason, setGameOverReason] = useState<'completed' | 'tooManyWrong'>('completed')
  const scoreRef = useRef<GameScore>(EMPTY_SCORE)

  const cfg = DIFFICULTY_CONFIGS[difficulty]

  const handleStart = useCallback((diff: Difficulty, vid: string | null) => {
    setDifficulty(diff)
    setVideoUrl(vid)
    setScore(EMPTY_SCORE)
    scoreRef.current = EMPTY_SCORE
    setRound(1)
    setPaused(false)
    setLastResult(null)
    setRunId(id => id + 1)
    setPhase('playing')
  }, [])

  const handleRoundComplete = useCallback((correctPicks: number) => {
    const k = DIFFICULTY_CONFIGS[difficulty].targetCount
    const perfect = correctPicks === k
    const failed = correctPicks <= k / 2
    const xpGained = perfect ? 60 + k * 10 : Math.round((correctPicks / k) * 30)

    setLastResult({ targetCount: k, correctPicks, perfect, failed, xpGained })

    setScore(prev => {
      const streak = perfect ? prev.currentStreak + 1 : 0
      const next: GameScore = {
        roundsPlayed: prev.roundsPlayed + 1,
        perfectRounds: prev.perfectRounds + (perfect ? 1 : 0),
        failedRounds: prev.failedRounds + (failed ? 1 : 0),
        totalCorrectPicks: prev.totalCorrectPicks + correctPicks,
        totalTargets: prev.totalTargets + k,
        xpEarned: prev.xpEarned + xpGained,
        currentStreak: streak,
        longestStreak: Math.max(prev.longestStreak, streak),
      }
      scoreRef.current = next
      return next
    })

    setPhase('feedback')
  }, [difficulty])

  const endGame = useCallback((reason: 'completed' | 'tooManyWrong', finalScore: GameScore, diff: Difficulty) => {
    const c = DIFFICULTY_CONFIGS[diff]
    const accuracy = finalScore.totalTargets > 0
      ? Math.round((finalScore.totalCorrectPicks / finalScore.totalTargets) * 100)
      : 0
    saveSession({
      gameId: 'focus-flow',
      gameName: 'Focus Flow',
      score: finalScore.totalCorrectPicks * 50 + finalScore.perfectRounds * 100,
      xpEarned: Math.round(finalScore.xpEarned * c.xpMultiplier),
      accuracy,
      difficulty: diff,
      timestamp: Date.now(),
      skills: ['focus', 'reaction'],
    })
    setGameOverReason(reason)
    setPhase('ended')
  }, [])

  const handleNext = useCallback(() => {
    const current = scoreRef.current
    if (current.failedRounds >= MAX_FAILED) {
      endGame('tooManyWrong', current, difficulty)
      return
    }
    if (round >= cfg.rounds) {
      endGame('completed', current, difficulty)
    } else {
      setRound(round + 1)
      setPhase('playing')
    }
  }, [round, cfg.rounds, difficulty, endGame])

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
      <ArenaScreen
        key={`${runId}-${round}`}
        difficulty={difficulty}
        round={round}
        totalRounds={cfg.rounds}
        streak={score.currentStreak}
        failedRounds={score.failedRounds}
        videoUrl={videoUrl}
        paused={paused}
        onRoundComplete={handleRoundComplete}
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

  if (phase === 'feedback' && lastResult) return (
    <FeedbackScreen
      result={lastResult}
      round={round}
      totalRounds={cfg.rounds}
      failedRounds={score.failedRounds}
      streak={score.currentStreak}
      onNext={handleNext}
    />
  )

  if (phase === 'ended') return (
    <EndScreen
      score={score}
      difficulty={difficulty}
      gameOverReason={gameOverReason}
      onPlayAgain={handlePlayAgain}
      onExit={() => navigate('/games')}
    />
  )

  return null
}
