import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { SetupScreen } from './components/SetupScreen'
import { MemorizeScreen } from './components/MemorizeScreen'
import { RecallScreen } from './components/RecallScreen'
import { FeedbackScreen } from './components/FeedbackScreen'
import { EndScreen } from './components/EndScreen'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import type { Difficulty, GamePhase, GameScore, RoundResult } from './types'
import { DIFFICULTY_CONFIGS, EMPTY_SCORE, MAX_WRONG, getSequenceLength } from './types'
import { saveSession } from '@/services/gameStorage'

function makeSequence(length: number, max: number): number[] {
  const seq: number[] = []
  while (seq.length < length) {
    const n = Math.floor(Math.random() * max) + 1
    if (!seq.includes(n)) seq.push(n)
  }
  return seq
}

export default function NumberSequenceGame() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [paused, setPaused] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [round, setRound] = useState(1)
  const [sequence, setSequence] = useState<number[]>([])
  const [score, setScore] = useState<GameScore>(EMPTY_SCORE)
  const [lastResult, setLastResult] = useState<RoundResult | null>(null)
  const [lastXp, setLastXp] = useState(0)
  const [gameOverReason, setGameOverReason] = useState<'completed' | 'tooManyWrong'>('completed')
  const scoreRef = useRef<GameScore>(EMPTY_SCORE)

  const cfg = DIFFICULTY_CONFIGS[difficulty]

  const startRound = useCallback((diff: Difficulty, r: number) => {
    const c = DIFFICULTY_CONFIGS[diff]
    const len = getSequenceLength(diff, r - 1)
    setSequence(makeSequence(len, c.maxNumber))
    setRound(r)
    setPhase('memorize')
  }, [])

  const handleStart = useCallback((diff: Difficulty, vid: string | null) => {
    setDifficulty(diff)
    setVideoUrl(vid)
    setScore(EMPTY_SCORE)
    scoreRef.current = EMPTY_SCORE
    setRound(1)
    setPaused(false)
    startRound(diff, 1)
  }, [startRound])

  const handleMemorizeDone = useCallback(() => {
    setPhase('recall')
  }, [])

  const endGame = useCallback((reason: 'completed' | 'tooManyWrong', finalScore: GameScore, diff: Difficulty) => {
    const c = DIFFICULTY_CONFIGS[diff]
    const accuracy = finalScore.roundsPlayed > 0
      ? Math.round((finalScore.roundsCorrect / finalScore.roundsPlayed) * 100)
      : 0
    const xpEarned = Math.round(finalScore.xpEarned * c.xpMultiplier)
    saveSession({
      gameId: 'number-sequence',
      gameName: 'Number Sequence',
      score: finalScore.roundsCorrect * 100 + finalScore.longestStreak * 10,
      xpEarned,
      accuracy,
      difficulty: diff,
      timestamp: Date.now(),
      skills: ['memory', 'focus', 'learning'],
    })
    setGameOverReason(reason)
    setPhase('ended')
  }, [])

  const handleSubmit = useCallback((input: number[]) => {
    const partialCorrect = sequence.reduce((acc, num, i) => acc + (input[i] === num ? 1 : 0), 0)
    const correct = partialCorrect === sequence.length
    const xpGain = correct ? 50 + sequence.length * 5 : Math.round((partialCorrect / sequence.length) * 25)

    const result: RoundResult = { sequence, userInput: input, correct, partialCorrect }
    setLastResult(result)
    setLastXp(xpGain)

    let newScore: GameScore
    setScore(prev => {
      const newStreak = correct ? prev.currentStreak + 1 : 0
      const newWrong = prev.wrongCount + (correct ? 0 : 1)
      newScore = {
        roundsPlayed: prev.roundsPlayed + 1,
        roundsCorrect: prev.roundsCorrect + (correct ? 1 : 0),
        wrongCount: newWrong,
        totalPartial: prev.totalPartial + partialCorrect,
        xpEarned: prev.xpEarned + xpGain,
        currentStreak: newStreak,
        longestStreak: Math.max(prev.longestStreak, newStreak),
      }
      scoreRef.current = newScore
      return newScore
    })

    setPhase('feedback')
  }, [sequence])

  const handleNext = useCallback(() => {
    const current = scoreRef.current
    if (current.wrongCount >= MAX_WRONG) {
      endGame('tooManyWrong', current, difficulty)
      return
    }
    if (round >= cfg.rounds) {
      endGame('completed', current, difficulty)
    } else {
      startRound(difficulty, round + 1)
    }
  }, [round, cfg.rounds, difficulty, startRound, endGame])

  const handlePlayAgain = useCallback(() => {
    scoreRef.current = EMPTY_SCORE
    handleStart(difficulty, videoUrl)
  }, [difficulty, videoUrl, handleStart])

  // Esc pauses mid-game, exits otherwise
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if ((phase === 'memorize' || phase === 'recall') && !paused) setPaused(true)
      else navigate('/games')
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate, phase, paused])

  if (phase === 'setup') return <SetupScreen onStart={handleStart} />

  if (phase === 'memorize' || phase === 'recall') return (
    <div style={{ position: 'relative' }}>
      {phase === 'memorize' ? (
        <MemorizeScreen
          sequence={sequence}
          difficulty={difficulty}
          round={round}
          totalRounds={cfg.rounds}
          videoUrl={videoUrl}
          paused={paused}
          onDone={handleMemorizeDone}
        />
      ) : (
        <RecallScreen
          sequence={sequence}
          difficulty={difficulty}
          round={round}
          totalRounds={cfg.rounds}
          wrongCount={score.wrongCount}
          videoUrl={videoUrl}
          onSubmit={handleSubmit}
        />
      )}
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
      wrongCount={score.wrongCount}
      xpGained={lastXp}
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
