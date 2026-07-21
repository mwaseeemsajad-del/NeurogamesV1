import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { SetupScreen } from './components/SetupScreen'
import { PlayScreen } from './components/PlayScreen'
import { RoundSummaryScreen } from './components/RoundSummaryScreen'
import { EndScreen } from './components/EndScreen'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import type { Difficulty, FoundWord, GamePhase, Puzzle, RoundOutcome } from './types'
import { DIFFICULTY_CONFIGS, MAX_FAILED_ATTEMPTS, countAvailableWords } from './types'
import { pickPuzzles } from './puzzles'
import { saveSession } from '@/services/gameStorage'

export default function WordWeaveGame() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [paused, setPaused] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [puzzles, setPuzzles] = useState<Puzzle[]>([])
  const [roundIndex, setRoundIndex] = useState(1)
  const [outcomes, setOutcomes] = useState<RoundOutcome[]>([])
  const [gameSeq, setGameSeq] = useState(0)
  const [failCount, setFailCount] = useState(0)
  const outcomesRef = useRef<RoundOutcome[]>([])
  const failsRef = useRef(0)

  const cfg = DIFFICULTY_CONFIGS[difficulty]

  const handleStart = useCallback((diff: Difficulty, vid: string | null) => {
    const c = DIFFICULTY_CONFIGS[diff]
    setDifficulty(diff)
    setVideoUrl(vid)
    setPuzzles(pickPuzzles(c.letterCounts, c.rounds))
    setOutcomes([])
    outcomesRef.current = []
    setRoundIndex(1)
    setPaused(false)
    setFailCount(0)
    failsRef.current = 0
    setGameSeq(s => s + 1)
    setPhase('playing')
  }, [])

  const handleFail = useCallback(() => {
    failsRef.current += 1
    setFailCount(failsRef.current)
  }, [])

  const endGame = useCallback((finalOutcomes: RoundOutcome[], diff: Difficulty) => {
    const c = DIFFICULTY_CONFIGS[diff]
    const totalPoints = finalOutcomes.reduce((sum, o) => sum + o.points, 0)
    const totalFound = finalOutcomes.reduce((sum, o) => sum + o.found.length, 0)
    const totalAvailable = finalOutcomes.reduce((sum, o) => sum + o.totalAvailable, 0)
    const accuracy = totalAvailable > 0 ? Math.round((totalFound / totalAvailable) * 100) : 0
    saveSession({
      gameId: 'word-weave',
      gameName: 'Word Weave',
      score: totalPoints,
      xpEarned: Math.round((totalPoints / 10) * c.xpMultiplier),
      accuracy,
      difficulty: diff,
      timestamp: Date.now(),
      skills: ['creativity', 'learning'],
    })
    setPhase('ended')
  }, [])

  const handleRoundEnd = useCallback((found: FoundWord[]) => {
    const puzzle = puzzles[roundIndex - 1]
    if (!puzzle) return
    const outcome: RoundOutcome = {
      puzzle,
      found,
      totalAvailable: countAvailableWords(puzzle, cfg.minWordLength),
      points: found.reduce((sum, f) => sum + f.points, 0),
    }
    setOutcomes(prev => {
      const next = [...prev, outcome]
      outcomesRef.current = next
      return next
    })
    setPhase('roundSummary')
  }, [puzzles, roundIndex, cfg.minWordLength])

  const handleNextRound = useCallback(() => {
    if (roundIndex >= cfg.rounds || failsRef.current >= MAX_FAILED_ATTEMPTS) {
      endGame(outcomesRef.current, difficulty)
    } else {
      setRoundIndex(r => r + 1)
      setPhase('playing')
    }
  }, [roundIndex, cfg.rounds, difficulty, endGame])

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

  const currentPuzzle = puzzles[roundIndex - 1]

  if (phase === 'playing' && currentPuzzle) return (
    <div style={{ position: 'relative' }}>
      <PlayScreen
        key={`${gameSeq}-${roundIndex}`}
        puzzle={currentPuzzle}
        roundTime={cfg.roundTime}
        minWordLength={cfg.minWordLength}
        round={roundIndex}
        totalRounds={cfg.rounds}
        totalAvailable={countAvailableWords(currentPuzzle, cfg.minWordLength)}
        videoUrl={videoUrl}
        paused={paused}
        failCount={failCount}
        onFail={handleFail}
        onRoundEnd={handleRoundEnd}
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

  if (phase === 'roundSummary' && outcomes.length > 0) return (
    <RoundSummaryScreen
      outcome={outcomes[outcomes.length - 1]}
      round={outcomes.length}
      totalRounds={cfg.rounds}
      outOfAttempts={failCount >= MAX_FAILED_ATTEMPTS}
      onNext={handleNextRound}
    />
  )

  if (phase === 'ended') return (
    <EndScreen
      outcomes={outcomes}
      difficulty={difficulty}
      onPlayAgain={handlePlayAgain}
      onExit={() => navigate('/games')}
    />
  )

  return null
}
