export type Difficulty = 'easy' | 'medium' | 'hard' | 'custom'
export type GamePhase = 'setup' | 'memorize' | 'recall' | 'ended'

export interface DifficultyPreset {
  count: number
  maxNumber: number
  xpMultiplier: number
  label: string
}

export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, DifficultyPreset> = {
  easy:   { count: 4, maxNumber: 20, xpMultiplier: 1.0, label: 'Easy'   },
  medium: { count: 6, maxNumber: 50, xpMultiplier: 1.5, label: 'Medium' },
  hard:   { count: 8, maxNumber: 99, xpMultiplier: 2.5, label: 'Hard'   },
}

export const GROUP_SIZE = 3
export const DEFAULT_MEMORIZE_TIME = 5
export const MEMORIZE_TIME_OPTIONS = [3, 5, 8, 10, 15]
export const MIN_COUNT = 3
export const MAX_COUNT = 15
export const CUSTOM_MAX_NUMBER = 50
export const CUSTOM_XP_MULTIPLIER = 1.5

export interface GameConfig {
  difficulty: Difficulty
  count: number
  maxNumber: number
  memorizeTime: number  // seconds each group of numbers stays visible
  xpMultiplier: number
  label: string
}

export function buildConfig(difficulty: Difficulty, customCount: number, memorizeTime: number): GameConfig {
  if (difficulty === 'custom') {
    return {
      difficulty,
      count: customCount,
      maxNumber: CUSTOM_MAX_NUMBER,
      memorizeTime,
      xpMultiplier: CUSTOM_XP_MULTIPLIER,
      label: 'Custom',
    }
  }
  const preset = DIFFICULTY_PRESETS[difficulty]
  return { difficulty, memorizeTime, ...preset }
}

export interface GameResult {
  sequence: number[]
  userInput: number[]
  correctCount: number
  mistakeCount: number
  xpEarned: number
}
