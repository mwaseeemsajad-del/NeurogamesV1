export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'custom'
export type GamePhase = 'setup' | 'countdown' | 'playing' | 'paused' | 'ended'
export type ColorId = 'red' | 'blue' | 'green'

export interface ColorDef {
  id: ColorId
  label: string
  /** balloon body base */
  hex: string
  /** lighter tone for the top-left highlight */
  light: string
  /** darker tone for the lower body */
  dark: string
  glow: string
}

export const COLORS: ColorDef[] = [
  { id: 'red',   label: 'Red',   hex: '#EF4444', light: '#FCA5A5', dark: '#B91C1C', glow: 'rgba(239,68,68,0.5)'  },
  { id: 'blue',  label: 'Blue',  hex: '#3B82F6', light: '#93C5FD', dark: '#1D4ED8', glow: 'rgba(59,130,246,0.5)' },
  { id: 'green', label: 'Green', hex: '#22C55E', light: '#86EFAC', dark: '#15803D', glow: 'rgba(34,197,94,0.5)'  },
]

export const COLOR_BY_ID: Record<ColorId, ColorDef> = Object.fromEntries(
  COLORS.map(c => [c.id, c]),
) as Record<ColorId, ColorDef>

/** The rule the whole game hangs on: the wanted colour swaps on this interval. */
export const DEFAULT_SWITCH_MS = 5_000

export interface GameConfig {
  difficulty: Difficulty
  /** seconds the round lasts */
  duration: number
  /** ms between target-colour switches */
  switchMs: number
  /** ms between balloon spawns */
  spawnMs: number
  /** px/s a balloon rises */
  riseSpeed: number
  /** balloon body width in px */
  size: number
  sound: boolean
}

export interface DifficultyPreset {
  label: string
  duration: number
  switchMs: number
  spawnMs: number
  riseSpeed: number
  size: number
  xpMultiplier: number
  hint: string
}

/**
 * Every preset keeps the 5-second colour switch — that is the game's core rule.
 * Difficulty comes from how fast balloons rise, how thick the stream is, and
 * how small the targets get.
 */
export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, DifficultyPreset> = {
  easy:   { label: 'Easy',   duration: 60, switchMs: DEFAULT_SWITCH_MS, spawnMs: 900, riseSpeed:  70, size: 92, xpMultiplier: 1,   hint: 'slow drift · big balloons' },
  medium: { label: 'Medium', duration: 90, switchMs: DEFAULT_SWITCH_MS, spawnMs: 650, riseSpeed: 100, size: 78, xpMultiplier: 1.5, hint: 'steady stream' },
  hard:   { label: 'Hard',   duration: 90, switchMs: DEFAULT_SWITCH_MS, spawnMs: 440, riseSpeed: 140, size: 66, xpMultiplier: 2,   hint: 'fast rise · dense sky' },
  expert: { label: 'Expert', duration: 120, switchMs: DEFAULT_SWITCH_MS, spawnMs: 320, riseSpeed: 185, size: 56, xpMultiplier: 3,  hint: 'swarm · tiny targets' },
}

export const DIFF_META: Record<Difficulty, { color: string; bg: string; border: string; glow: string }> = {
  easy:   { color: '#34D399', bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.25)',  glow: 'rgba(52,211,153,0.15)'  },
  medium: { color: '#F59E0B', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  glow: 'rgba(245,158,11,0.15)'  },
  hard:   { color: '#FB923C', bg: 'rgba(251,146,60,0.08)',  border: 'rgba(251,146,60,0.25)',  glow: 'rgba(251,146,60,0.15)'  },
  expert: { color: '#F87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.25)', glow: 'rgba(248,113,113,0.15)' },
  custom: { color: '#A78BFA', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.25)', glow: 'rgba(167,139,250,0.15)' },
}

export const MIN_DURATION = 20
export const MAX_DURATION = 300
export const MIN_SWITCH_MS = 1_000
export const MAX_SWITCH_MS = 15_000
export const MIN_SPAWN_MS = 150
export const MAX_SPAWN_MS = 2_000
export const MIN_RISE_SPEED = 40
export const MAX_RISE_SPEED = 320
export const MIN_SIZE = 40
export const MAX_SIZE = 130

export function buildConfig(difficulty: Difficulty, custom: Omit<GameConfig, 'difficulty'>): GameConfig {
  if (difficulty === 'custom') return { difficulty, ...custom }
  const p = DIFFICULTY_PRESETS[difficulty]
  return {
    difficulty,
    duration: p.duration,
    switchMs: p.switchMs,
    spawnMs: p.spawnMs,
    riseSpeed: p.riseSpeed,
    size: p.size,
    sound: custom.sound,
  }
}

/* ── Balloons ──────────────────────────────────────────────── */

export interface Balloon {
  id: number
  colorId: ColorId
  /** horizontal centre the balloon sways around, px */
  baseX: number
  /** current top edge, px from the top of the arena */
  y: number
  /** rise rate, px/s */
  vy: number
  width: number
  height: number
  swayAmp: number
  swayFreq: number
  swayPhase: number
  state: BalloonState
  /** line already evaluated — the colour wanted at that instant is what counted */
  crossed: boolean
  popped: boolean
  /** timestamp of the pop, so the burst can finish before removal */
  poppedAt: number
}

export const BALLOON_ASPECT = 1.22
/** how far past the top edge a balloon travels before it counts as escaped */
export const ESCAPE_MARGIN = 12

/**
 * A thin blurred line 100px down from the top, tinted to the colour currently
 * being hunted. Purely a signal: a balloon of that colour crossing it fades out
 * on the way up, so you can see at a glance what got away. No score attached —
 * the only cost of letting one go is the points you didn't take.
 */
export const DEADLINE_Y = 100

/** ms the fade takes once a wanted balloon crosses the line */
export const FADE_MS = 700

export type BalloonState = 'rising' | 'fading'

let nextId = 1
export function resetBalloonIds(): void {
  nextId = 1
}

export function makeBalloon(cfg: GameConfig, arenaW: number, arenaH: number): Balloon {
  const width = cfg.size * (0.85 + Math.random() * 0.3)
  const height = width * BALLOON_ASPECT
  const swayAmp = 12 + Math.random() * 26
  const margin = width / 2 + swayAmp + 8
  return {
    id: nextId++,
    colorId: COLORS[Math.floor(Math.random() * COLORS.length)].id,
    baseX: margin + Math.random() * Math.max(1, arenaW - margin * 2),
    y: arenaH + Math.random() * 60,
    vy: cfg.riseSpeed * (0.82 + Math.random() * 0.36),
    width,
    height,
    swayAmp,
    swayFreq: 0.4 + Math.random() * 0.5,
    swayPhase: Math.random() * Math.PI * 2,
    state: 'rising',
    crossed: false,
    popped: false,
    poppedAt: 0,
  }
}

/* ── Scoring ───────────────────────────────────────────────── */

export const POINTS_PER_POP = 10
export const PENALTY_WRONG_COLOR = 5
export const COMBO_BONUS = 2
/** combo needed before the bonus starts stacking */
export const COMBO_THRESHOLD = 3

export interface GameScore {
  /** target-colour balloons popped */
  popped: number
  /** balloons popped that were the wrong colour */
  wrongColor: number
  /**
   * Wanted balloons that crossed the line and faded out. Shown at the end as
   * feedback only — it costs no points, no combo, and is not in accuracy.
   */
  gotAway: number
  points: number
  combo: number
  maxCombo: number
}

export const EMPTY_SCORE: GameScore = {
  popped: 0, wrongColor: 0, gotAway: 0, points: 0, combo: 0, maxCombo: 0,
}

/** Points for one correct pop, including the combo bonus once the streak is hot. */
export function popValue(comboAfterPop: number): number {
  const bonus = comboAfterPop >= COMBO_THRESHOLD ? (comboAfterPop - COMBO_THRESHOLD + 1) * COMBO_BONUS : 0
  return POINTS_PER_POP + bonus
}

/** Share of your clicks that hit the wanted colour. Balloons you never clicked
 *  don't enter into it — letting one go costs nothing but the points forgone. */
export function computeAccuracy(score: GameScore): number {
  const clicks = score.popped + score.wrongColor
  if (clicks === 0) return 0
  return Math.round((score.popped / clicks) * 100)
}

export function computeXp(score: GameScore, difficulty: Difficulty): number {
  const mult = difficulty === 'custom' ? 1 : DIFFICULTY_PRESETS[difficulty].xpMultiplier
  return Math.max(0, Math.round((score.popped * 8 + score.maxCombo * 3) * mult))
}

/* ── Prefs ─────────────────────────────────────────────────── */

const PREFS_KEY = 'neurogames_balloon_game_prefs'

export const DEFAULT_CONFIG: GameConfig = {
  difficulty: 'medium',
  duration: DIFFICULTY_PRESETS.medium.duration,
  switchMs: DEFAULT_SWITCH_MS,
  spawnMs: DIFFICULTY_PRESETS.medium.spawnMs,
  riseSpeed: DIFFICULTY_PRESETS.medium.riseSpeed,
  size: DIFFICULTY_PRESETS.medium.size,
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
