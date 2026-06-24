export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'countdown' | 'playing' | 'paused' | 'ended'

export interface BallData {
  id: number                    // 1-based click order
  x: number
  y: number
  vx: number                   // px/s
  vy: number
  radius: number
  from: string                 // gradient color start
  to: string                   // gradient color end
  clicked: boolean
  nextChangeAt: number         // timestamp for next random direction change
}

export interface DifficultyConfig {
  ballCount: number
  speedMultiplier: number
  radius: number
  timeLimit: number            // seconds
  xpMultiplier: number
}

export interface GameScore {
  correct: number
  incorrect: number
  combo: number
  maxCombo: number
  xpEarned: number
  timeUsed: number
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy:   { ballCount: 25, speedMultiplier: 0.5, radius: 32, timeLimit: 120, xpMultiplier: 1.0 },
  medium: { ballCount: 35, speedMultiplier: 1.0, radius: 26, timeLimit: 90,  xpMultiplier: 1.5 },
  hard:   { ballCount: 50, speedMultiplier: 1.8, radius: 21, timeLimit: 60,  xpMultiplier: 2.0 },
}

export const BALL_GRADIENTS: Array<[string, string]> = [
  ['#7C3AED', '#EC4899'],
  ['#2563EB', '#67E8F9'],
  ['#EA580C', '#FCD34D'],
  ['#059669', '#2DD4BF'],
  ['#4338CA', '#818CF8'],
  ['#DC2626', '#FB923C'],
  ['#0891B2', '#34D399'],
  ['#9333EA', '#F472B6'],
  ['#1D4ED8', '#A78BFA'],
  ['#B45309', '#FDE68A'],
]
