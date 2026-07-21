export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'playing' | 'feedback' | 'ended'
export type RoundPhase = 'highlight' | 'tracking' | 'picking'

export interface DifficultyConfig {
  orbCount: number       // orbs on screen in round 1
  targetCount: number    // K targets to track each round
  trackingTime: number   // seconds of drifting per round
  baseSpeed: number      // px/s in round 1
  rounds: number
  xpMultiplier: number
  label: string
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy:   { orbCount: 6,  targetCount: 2, trackingTime: 6,  baseSpeed: 90,  rounds: 5, xpMultiplier: 1.0, label: 'Easy'   },
  medium: { orbCount: 8,  targetCount: 3, trackingTime: 8,  baseSpeed: 130, rounds: 5, xpMultiplier: 1.5, label: 'Medium' },
  hard:   { orbCount: 10, targetCount: 4, trackingTime: 10, baseSpeed: 170, rounds: 5, xpMultiplier: 2.5, label: 'Hard'   },
}

export const HIGHLIGHT_TIME = 2   // seconds targets pulse before tracking starts
export const ORB_RADIUS = 28      // px → 56px orbs
export const MAX_FAILED = 3       // failed rounds before early game over

/** Speed rises ~12% each round (roundIndex is 0-based). */
export function getRoundSpeed(diff: Difficulty, roundIndex: number): number {
  return DIFFICULTY_CONFIGS[diff].baseSpeed * Math.pow(1.12, roundIndex)
}

/** Rounds 3+ add one extra distractor orb per round. */
export function getRoundOrbCount(diff: Difficulty, roundIndex: number): number {
  return DIFFICULTY_CONFIGS[diff].orbCount + Math.max(0, roundIndex - 1)
}

export interface OrbData {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  speed: number      // constant cruise speed, restored after repulsion nudges
  isTarget: boolean
  selected: boolean
}

export interface RoundResult {
  targetCount: number
  correctPicks: number
  perfect: boolean
  failed: boolean    // ≤ half of the targets found
  xpGained: number
}

export interface GameScore {
  roundsPlayed: number
  perfectRounds: number
  failedRounds: number
  totalCorrectPicks: number
  totalTargets: number
  xpEarned: number
  currentStreak: number
  longestStreak: number
}

export const EMPTY_SCORE: GameScore = {
  roundsPlayed: 0,
  perfectRounds: 0,
  failedRounds: 0,
  totalCorrectPicks: 0,
  totalTargets: 0,
  xpEarned: 0,
  currentStreak: 0,
  longestStreak: 0,
}
