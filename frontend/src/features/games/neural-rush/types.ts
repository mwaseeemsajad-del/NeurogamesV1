export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'playing' | 'ended'
export type StimulusShape = 'circle' | 'square' | 'triangle'

export const STIM_COLORS = {
  green: '#34D399',
  red: '#F87171',
  amber: '#F59E0B',
} as const

export type StimulusColorName = keyof typeof STIM_COLORS

export interface Stimulus {
  shape: StimulusShape
  colorName: StimulusColorName
  color: string
  isGo: boolean
}

function stim(shape: StimulusShape, colorName: StimulusColorName, isGo: boolean): Stimulus {
  return { shape, colorName, color: STIM_COLORS[colorName], isGo }
}

export interface DifficultyConfig {
  label: string
  trials: number
  windowMs: number
  xpMultiplier: number
  rule: string        // in-game reminder chip
  complexity: string  // setup card descriptor
  goStimulus: Stimulus
  noGoStimuli: Stimulus[]
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    trials: 20,
    windowMs: 1100,
    xpMultiplier: 1.0,
    rule: 'Tap green circles only',
    complexity: 'Green = go · Red = stop',
    goStimulus: stim('circle', 'green', true),
    noGoStimuli: [stim('circle', 'red', false)],
  },
  medium: {
    label: 'Medium',
    trials: 30,
    windowMs: 850,
    xpMultiplier: 1.5,
    rule: 'Tap green circles · ignore red & amber',
    complexity: 'Red & amber = stop',
    goStimulus: stim('circle', 'green', true),
    noGoStimuli: [stim('circle', 'red', false), stim('circle', 'amber', false)],
  },
  hard: {
    label: 'Hard',
    trials: 40,
    windowMs: 650,
    xpMultiplier: 2.5,
    rule: 'Tap green CIRCLES only · squares are traps',
    complexity: 'Green squares are traps',
    goStimulus: stim('circle', 'green', true),
    noGoStimuli: [stim('circle', 'red', false), stim('square', 'green', false), stim('triangle', 'amber', false)],
  },
}

export const GO_PROBABILITY = 0.6
export const DELAY_MIN_MS = 500
export const DELAY_MAX_MS = 1400
export const FEEDBACK_MS = 600
export const FALSE_ALARM_PENALTY = 25

export function pickStimulus(diff: Difficulty): Stimulus {
  const cfg = DIFFICULTY_CONFIGS[diff]
  if (Math.random() < GO_PROBABILITY) return cfg.goStimulus
  return cfg.noGoStimuli[Math.floor(Math.random() * cfg.noGoStimuli.length)]
}

export function hitPoints(windowMs: number, reactionMs: number): number {
  return Math.max(10, Math.round(((windowMs - reactionMs) / windowMs) * 100))
}

export type TrialOutcome = 'hit' | 'miss' | 'correctReject' | 'falseAlarm'

export interface TrialResult {
  outcome: TrialOutcome
  reactionMs: number | null   // set only for hits
  pointsEarned: number        // set only for hits, 0 otherwise
}

export interface GameScore {
  trialsPlayed: number
  hits: number
  misses: number
  correctRejects: number
  falseAlarms: number
  points: number
  totalReactionMs: number
  bestMs: number | null
  currentStreak: number
  longestStreak: number
}

export const EMPTY_SCORE: GameScore = {
  trialsPlayed: 0,
  hits: 0,
  misses: 0,
  correctRejects: 0,
  falseAlarms: 0,
  points: 0,
  totalReactionMs: 0,
  bestMs: null,
  currentStreak: 0,
  longestStreak: 0,
}

export function getAvgMs(score: GameScore): number | null {
  return score.hits > 0 ? Math.round(score.totalReactionMs / score.hits) : null
}

export function computeAccuracy(score: GameScore): number {
  return score.trialsPlayed > 0
    ? Math.round(((score.hits + score.correctRejects) / score.trialsPlayed) * 100)
    : 0
}

export function computeXp(score: GameScore, diff: Difficulty): number {
  return Math.round((score.points / 10 + score.longestStreak * 2) * DIFFICULTY_CONFIGS[diff].xpMultiplier)
}
