import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { SetupScreen } from './components/SetupScreen'
import { MemorizeScreen } from './components/MemorizeScreen'
import { RecallScreen } from './components/RecallScreen'
import { EndScreen } from './components/EndScreen'
import type { GameConfig, GamePhase, GameResult } from './types'
import { PauseButton, PauseOverlay } from '../shared/PauseOverlay'
import { saveSession } from '@/services/gameStorage'

function makeSequence(length: number, max: number): number[] {
  const seq: number[] = []
  while (seq.length < length) {
    const n = Math.floor(Math.random() * max) + 1
    if (!seq.includes(n)) seq.push(n)
  }
  return seq
}

export default function NumberRecallGame() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [paused, setPaused] = useState(false)
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [sequence, setSequence] = useState<number[]>([])
  const [result, setResult] = useState<GameResult | null>(null)
  const [startedAt, setStartedAt] = useState(0)

  const handleStart = useCallback((cfg: GameConfig, vid: string | null) => {
    setConfig(cfg)
    setVideoUrl(vid)
    setSequence(makeSequence(cfg.count, cfg.maxNumber))
    setResult(null)
    setPaused(false)
    setStartedAt(Date.now())
    setPhase('memorize')
  }, [])

  const handleMemorizeDone = useCallback(() => {
    setPhase('recall')
  }, [])

  const handleSubmit = useCallback((input: number[]) => {
    if (!config) return
    const correctCount = sequence.reduce((acc, num, i) => acc + (input[i] === num ? 1 : 0), 0)
    const mistakeCount = sequence.length - correctCount
    const perfect = mistakeCount === 0
    const xpEarned = Math.round((correctCount * 10 + (perfect ? 40 : 0)) * config.xpMultiplier)
    const accuracy = Math.round((correctCount / sequence.length) * 100)

    setResult({ sequence, userInput: input, correctCount, mistakeCount, xpEarned })

    saveSession({
      gameId: 'number-recall',
      gameName: 'Number Recall',
      score: correctCount * 100 + (perfect ? 200 : 0),
      xpEarned,
      accuracy,
      difficulty: config.difficulty,
      timestamp: Date.now(),
      skills: ['memory', 'focus'],
      mistakes: mistakeCount,
      durationSeconds: Math.round((Date.now() - startedAt) / 1000),
    })
    setPhase('ended')
  }, [config, sequence, startedAt])

  const handlePlayAgain = useCallback(() => {
    if (config) handleStart(config, videoUrl)
  }, [config, videoUrl, handleStart])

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

  if ((phase === 'memorize' || phase === 'recall') && config) return (
    <div style={{ position: 'relative' }}>
      {phase === 'memorize' ? (
        <MemorizeScreen
          sequence={sequence}
          config={config}
          videoUrl={videoUrl}
          paused={paused}
          onDone={handleMemorizeDone}
        />
      ) : (
        <RecallScreen
          sequence={sequence}
          config={config}
          videoUrl={videoUrl}
          onSubmit={handleSubmit}
        />
      )}
      {!paused && <PauseButton onClick={() => setPaused(true)} />}
      <AnimatePresence>
        {paused && (
          <PauseOverlay
            onResume={() => setPaused(false)}
            onRestart={() => handleStart(config, videoUrl)}
            onExit={() => navigate('/games')}
          />
        )}
      </AnimatePresence>
    </div>
  )

  if (phase === 'ended' && result && config) return (
    <EndScreen
      result={result}
      config={config}
      onPlayAgain={handlePlayAgain}
      onExit={() => navigate('/games')}
    />
  )

  return null
}
