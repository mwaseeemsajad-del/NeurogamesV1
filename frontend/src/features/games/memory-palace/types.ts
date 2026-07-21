export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'showing' | 'recall' | 'feedback' | 'ended'

export interface DifficultyConfig {
  gridSize: number
  cols: number
  gridLabel: string
  sequenceProgression: number[]  // length per round index
  showMs: number                 // how long each card stays lit
  gapMs: number                  // gap between flashes
  rounds: number
  xpMultiplier: number
  label: string
}

// Easy:   3 → 4 → 5 → 6 → 7   on a 3×3 grid
// Medium: 4 → 5 → 6 → 8 → 9   on a 3×4 grid
// Hard:   5 → 6 → 8 → 10 → 11 on a 4×4 grid
export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy:   { gridSize: 9,  cols: 3, gridLabel: '3×3', sequenceProgression: [3, 4, 5, 6, 7],   showMs: 700, gapMs: 250, rounds: 5, xpMultiplier: 1.0, label: 'Easy'   },
  medium: { gridSize: 12, cols: 4, gridLabel: '3×4', sequenceProgression: [4, 5, 6, 8, 9],   showMs: 550, gapMs: 200, rounds: 5, xpMultiplier: 1.5, label: 'Medium' },
  hard:   { gridSize: 16, cols: 4, gridLabel: '4×4', sequenceProgression: [5, 6, 8, 10, 11], showMs: 420, gapMs: 160, rounds: 5, xpMultiplier: 2.5, label: 'Hard'   },
}

export function getSequenceLength(diff: Difficulty, roundIndex: number): number {
  const prog = DIFFICULTY_CONFIGS[diff].sequenceProgression
  return prog[Math.min(roundIndex, prog.length - 1)]
}

/** Stable emoji per grid cell — shown while a card is lit or after a correct click. */
export const CARD_EMOJIS = ['🌙', '⭐', '🔥', '💎', '🌊', '🍀', '⚡', '🌸', '🎯', '🦋', '🍇', '🐚', '🪐', '🍁', '🔮', '🐠'] as const

export interface RoundResult {
  sequenceLength: number
  partialCorrect: number
  correct: boolean
}

export interface GameScore {
  roundsPlayed: number
  roundsCorrect: number
  wrongCount: number
  totalPartial: number
  xpEarned: number
  longestStreak: number
  currentStreak: number
}

export const EMPTY_SCORE: GameScore = {
  roundsPlayed: 0,
  roundsCorrect: 0,
  wrongCount: 0,
  totalPartial: 0,
  xpEarned: 0,
  longestStreak: 0,
  currentStreak: 0,
}

export const MAX_WRONG = 3
