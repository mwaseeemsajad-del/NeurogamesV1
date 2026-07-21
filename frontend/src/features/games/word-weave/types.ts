export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'setup' | 'playing' | 'roundSummary' | 'ended'

export interface DifficultyConfig {
  letterCounts: number[]   // puzzle sizes drawn from (6 and/or 7 letters)
  roundTime: number        // seconds per round
  minWordLength: number
  rounds: number
  xpMultiplier: number
  label: string
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy:   { letterCounts: [6],    roundTime: 90, minWordLength: 3, rounds: 3, xpMultiplier: 1.0, label: 'Easy'   },
  medium: { letterCounts: [6, 7], roundTime: 75, minWordLength: 3, rounds: 3, xpMultiplier: 1.5, label: 'Medium' },
  hard:   { letterCounts: [7],    roundTime: 60, minWordLength: 4, rounds: 3, xpMultiplier: 2.5, label: 'Hard'   },
}

export interface Puzzle {
  id: string
  letters: string   // lowercase seed letters, 6 or 7 chars
  words: string[]   // all lowercase valid words (3+ letters), includes the seed word
}

export interface FoundWord {
  word: string
  points: number
}

export interface RoundOutcome {
  puzzle: Puzzle
  found: FoundWord[]
  totalAvailable: number   // words meeting the difficulty's min length
  points: number
}

/** Wrong submissions allowed across the whole game — hitting the limit ends it. */
export const MAX_FAILED_ATTEMPTS = 5
/** Failed attempts before hints start appearing. */
export const HINT_UNLOCK_FAILS = 2

/** Longer words score quadratically more: 3 → 90, 4 → 160, 5 → 250, 6 → 360, 7 → 490. */
export function wordPoints(word: string): number {
  return word.length * word.length * 10
}

export function countAvailableWords(puzzle: Puzzle, minWordLength: number): number {
  return puzzle.words.filter(w => w.length >= minWordLength).length
}
