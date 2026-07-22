export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'adaptive' | 'custom'
export type GamePhase = 'setup' | 'show' | 'recall' | 'feedback' | 'ended'
export type InputMethod = 'touch' | 'voice' | 'both'
export type VoiceLang = 'en-US' | 'es-ES'

export interface ColorDef {
  id: string
  hex: string
  glow: string
  /** content color drawn on top of the swatch (key hints etc.) */
  text: string
  label: Record<'en' | 'es', string>
  /** spoken synonyms, lowercase, accent-stripped */
  words: Record<'en' | 'es', string[]>
}

export const COLORS: ColorDef[] = [
  { id: 'yellow', hex: '#FACC15', glow: 'rgba(250,204,21,0.45)',  text: '#09090F', label: { en: 'Yellow', es: 'Amarillo' }, words: { en: ['yellow'],            es: ['amarillo'] } },
  { id: 'green',  hex: '#22C55E', glow: 'rgba(34,197,94,0.45)',   text: '#09090F', label: { en: 'Green',  es: 'Verde' },    words: { en: ['green'],             es: ['verde'] } },
  { id: 'blue',   hex: '#3B82F6', glow: 'rgba(59,130,246,0.45)',  text: '#FFFFFF', label: { en: 'Blue',   es: 'Azul' },     words: { en: ['blue'],              es: ['azul'] } },
  { id: 'red',    hex: '#EF4444', glow: 'rgba(239,68,68,0.45)',   text: '#FFFFFF', label: { en: 'Red',    es: 'Rojo' },     words: { en: ['red'],               es: ['rojo', 'roja'] } },
  { id: 'orange', hex: '#F97316', glow: 'rgba(249,115,22,0.45)',  text: '#09090F', label: { en: 'Orange', es: 'Naranja' },  words: { en: ['orange'],            es: ['naranja'] } },
  { id: 'purple', hex: '#A855F7', glow: 'rgba(168,85,247,0.45)',  text: '#FFFFFF', label: { en: 'Purple', es: 'Morado' },   words: { en: ['purple', 'violet'],  es: ['morado', 'violeta', 'purpura'] } },
  { id: 'white',  hex: '#F8FAFC', glow: 'rgba(248,250,252,0.40)', text: '#09090F', label: { en: 'White',  es: 'Blanco' },   words: { en: ['white'],             es: ['blanco', 'blanca'] } },
]

export const COLOR_BY_ID: Record<string, ColorDef> = Object.fromEntries(COLORS.map(c => [c.id, c]))

export interface GameConfig {
  difficulty: Difficulty
  /** colors per sequence (adaptive mode: starting length) */
  length: number
  displayMs: number
  intervalMs: number
  reps: number
  inputMethod: InputMethod
  voiceLang: VoiceLang
  sound: boolean
}

export interface DifficultyPreset {
  length: number
  displayMs: number
  intervalMs: number
  reps: number
}

export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, DifficultyPreset> = {
  easy:     { length: 3, displayMs: 900, intervalMs: 400, reps: 5 },
  medium:   { length: 5, displayMs: 700, intervalMs: 300, reps: 8 },
  hard:     { length: 7, displayMs: 500, intervalMs: 250, reps: 10 },
  expert:   { length: 9, displayMs: 350, intervalMs: 150, reps: 12 },
  adaptive: { length: 4, displayMs: 700, intervalMs: 300, reps: 10 },
}

export const DIFF_META: Record<Difficulty, { label: string; color: string; hint: string }> = {
  easy:     { label: 'Easy',     color: '#34D399', hint: '3 colors · slow' },
  medium:   { label: 'Medium',   color: '#F59E0B', hint: '5 colors' },
  hard:     { label: 'Hard',     color: '#FB923C', hint: '7 colors · fast' },
  expert:   { label: 'Expert',   color: '#F87171', hint: '9 colors · rapid' },
  adaptive: { label: 'Adaptive', color: '#67E8F9', hint: 'tracks your limit' },
  custom:   { label: 'Custom',   color: '#A78BFA', hint: 'full control' },
}

export const MIN_LENGTH = 2
export const MIN_DISPLAY_MS = 100
export const MIN_INTERVAL_MS = 0
export const MIN_REPS = 1

export function buildConfig(difficulty: Difficulty, custom: Omit<GameConfig, 'difficulty'>): GameConfig {
  if (difficulty === 'custom') return { difficulty, ...custom }
  const p = DIFFICULTY_PRESETS[difficulty]
  return { ...custom, difficulty, length: p.length, displayMs: p.displayMs, intervalMs: p.intervalMs, reps: p.reps }
}

export function makeSequence(length: number): string[] {
  return Array.from({ length }, () => COLORS[Math.floor(Math.random() * COLORS.length)].id)
}

export interface RoundResult {
  target: string[]
  input: string[]
  correct: number
  incorrect: number
  missed: number
  points: number
  perfect: boolean
  /** ms per answered color */
  responseTimes: number[]
}

/** +1 correct · −1 incorrect · −1 omitted. */
export function scoreRound(target: string[], input: string[], responseTimes: number[]): RoundResult {
  let correct = 0
  let incorrect = 0
  let missed = 0
  target.forEach((colorId, i) => {
    if (input[i] === undefined) missed++
    else if (input[i] === colorId) correct++
    else incorrect++
  })
  return {
    target,
    input,
    correct,
    incorrect,
    missed,
    points: correct - incorrect - missed,
    perfect: correct === target.length,
    responseTimes,
  }
}

/** Adaptive mode: perfect round pushes length up; below 50 % accuracy pulls it down. */
export function adaptLength(current: number, round: RoundResult): number {
  if (round.perfect) return current + 1
  if (round.correct / round.target.length < 0.5) return Math.max(MIN_LENGTH, current - 1)
  return current
}

export interface SessionSummary {
  score: number
  maxScore: number
  correct: number
  incorrect: number
  missed: number
  perfectRounds: number
  /** length of the longest sequence reproduced without any error */
  longestPerfectSequence: number
  avgResponseMs: number
  rounds: RoundResult[]
}

export function summarize(rounds: RoundResult[]): SessionSummary {
  const allTimes = rounds.flatMap(r => r.responseTimes)
  return {
    score: rounds.reduce((s, r) => s + r.points, 0),
    maxScore: rounds.reduce((s, r) => s + r.target.length, 0),
    correct: rounds.reduce((s, r) => s + r.correct, 0),
    incorrect: rounds.reduce((s, r) => s + r.incorrect, 0),
    missed: rounds.reduce((s, r) => s + r.missed, 0),
    perfectRounds: rounds.filter(r => r.perfect).length,
    longestPerfectSequence: rounds.reduce((m, r) => (r.perfect ? Math.max(m, r.target.length) : m), 0),
    avgResponseMs: allTimes.length ? Math.round(allTimes.reduce((a, b) => a + b, 0) / allTimes.length) : 0,
    rounds,
  }
}

const PREFS_KEY = 'neurogames_color_sequence_prefs'

export const DEFAULT_CONFIG: GameConfig = {
  difficulty: 'medium',
  length: 5,
  displayMs: 700,
  intervalMs: 300,
  reps: 8,
  inputMethod: 'touch',
  voiceLang: 'en-US',
  sound: true,
}

export function loadPrefs(): GameConfig {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return DEFAULT_CONFIG
    return { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<GameConfig>) }
  } catch {
    return DEFAULT_CONFIG
  }
}

export function savePrefs(config: GameConfig): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(config))
}
