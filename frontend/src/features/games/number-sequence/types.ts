export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'memorize' | 'recall' | 'feedback' | 'ended'

export interface DifficultyConfig {
  sequenceProgression: number[]  // length per round index
  memorizeTime: number
  maxNumber: number
  rounds: number
  xpMultiplier: number
  label: string
}

// Easy:   3 → 5 → 7 → 9 → 11 (+2 each)
// Medium: 3 → 6 → 9 → 12 → 15 (+3 each)
// Hard:   3 → 7 → 11 → 15 → 19 (+4 each)
export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy:   { sequenceProgression: [3, 5, 7, 9, 11],        memorizeTime: 8, maxNumber: 20, rounds: 5, xpMultiplier: 1.0, label: 'Easy'   },
  medium: { sequenceProgression: [3, 6, 9, 12, 15],       memorizeTime: 6, maxNumber: 50, rounds: 5, xpMultiplier: 1.5, label: 'Medium' },
  hard:   { sequenceProgression: [3, 7, 11, 15, 19],      memorizeTime: 4, maxNumber: 99, rounds: 5, xpMultiplier: 2.5, label: 'Hard'   },
}

export function getSequenceLength(diff: Difficulty, roundIndex: number): number {
  const prog = DIFFICULTY_CONFIGS[diff].sequenceProgression
  return prog[Math.min(roundIndex, prog.length - 1)]
}

export interface RoundResult {
  sequence: number[]
  userInput: number[]
  correct: boolean
  partialCorrect: number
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
