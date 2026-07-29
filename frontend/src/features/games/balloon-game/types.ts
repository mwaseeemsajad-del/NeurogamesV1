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

/* ── Shapes ────────────────────────────────────────────────── */

export type ShapeId =
  | 'circle' | 'oval' | 'square' | 'rectangle' | 'triangle'
  | 'pentagon' | 'hexagon' | 'heptagon' | 'octagon' | 'nonagon'

/** how the form is drawn — the last one covers every regular polygon */
export type ShapeKind = 'circle' | 'oval' | 'rect' | 'polygon'

export interface ShapeDef {
  id: ShapeId
  label: string
  kind: ShapeKind
  /** 0 for the round and rectangular forms */
  sides: number
  /** width ÷ height, for the forms that are not square in their box */
  ratio: number
}

/**
 * Ordered easiest to hardest to separate at a glance. A round only uses the
 * first `shapeCount`, so Easy never has to tell a heptagon from an octagon
 * while both are drifting past.
 *
 * Oval sits next to circle and rectangle next to square on purpose: those pairs
 * are the first real discrimination test, well before the high-sided polygons.
 */
export const SHAPES: ShapeDef[] = [
  { id: 'circle',    label: 'Circle',    kind: 'circle',  sides: 0, ratio: 1 },
  { id: 'square',    label: 'Square',    kind: 'polygon', sides: 4, ratio: 1 },
  { id: 'triangle',  label: 'Triangle',  kind: 'polygon', sides: 3, ratio: 1 },
  { id: 'oval',      label: 'Oval',      kind: 'oval',    sides: 0, ratio: 1.55 },
  { id: 'rectangle', label: 'Rectangle', kind: 'rect',    sides: 4, ratio: 1.62 },
  { id: 'hexagon',   label: 'Hexagon',   kind: 'polygon', sides: 6, ratio: 1 },
  { id: 'pentagon',  label: 'Pentagon',  kind: 'polygon', sides: 5, ratio: 1 },
  { id: 'octagon',   label: 'Octagon',   kind: 'polygon', sides: 8, ratio: 1 },
  { id: 'heptagon',  label: 'Heptagon',  kind: 'polygon', sides: 7, ratio: 1 },
  { id: 'nonagon',   label: 'Nonagon',   kind: 'polygon', sides: 9, ratio: 1 },
]

/* ── Attributes layered on by difficulty ───────────────────── */

/**
 * How the figure is finished. One attribute with three values, not two
 * overlapping ones: a figure is shiny or matte or transparent, never a mix.
 *
 * There is no "opaque" — a figure that is not transparent is either shiny or
 * matte, and naming the solidity separately only invited the confusion this
 * replaced.
 */
export type Finish = 'shiny' | 'matte' | 'transparent'

export const FINISHES: { id: Finish; label: string; hint: string }[] = [
  { id: 'shiny', label: 'Shiny', hint: 'lit from within' },
  { id: 'matte', label: 'Matte', hint: 'flat, no glow' },
  { id: 'transparent', label: 'Transparent', hint: 'see-through' },
]

export const SHAPE_BY_ID: Record<ShapeId, ShapeDef> = Object.fromEntries(
  SHAPES.map(s => [s.id, s]),
) as Record<ShapeId, ShapeDef>

/**
 * Points for a regular polygon inscribed in a `size` box.
 * Odd counts get a vertex at the top and a flat base; even counts are rotated
 * half a step so they sit flat rather than balancing on a corner — otherwise a
 * square reads as a diamond and a hexagon as a spinning top.
 */
export function polygonPoints(sides: number, size: number): string {
  const r = size / 2
  const offset = sides % 2 === 0 ? -Math.PI / 2 + Math.PI / sides : -Math.PI / 2
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2 + offset
    return `${(r + r * Math.cos(a)).toFixed(2)},${(r + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
}

/**
 * What the bar is asking for. All three parts always count — a red matte
 * triangle and a red shiny triangle are different objects, and only the one
 * named is worth anything.
 */
export interface Target {
  colorId: ColorId
  shapeId: ShapeId
  finish: Finish
}

export function targetLabel(t: Target): string {
  const finish = FINISHES.find(f => f.id === t.finish)?.label ?? ''
  return `${finish} ${COLOR_BY_ID[t.colorId].label} ${SHAPE_BY_ID[t.shapeId].label}`.trim()
}

/** The rule the whole game hangs on: the wanted colour swaps on this interval. */
export const DEFAULT_SWITCH_MS = 5_000

export interface GameConfig {
  difficulty: Difficulty
  /** seconds the round lasts */
  duration: number
  /** ms between target switches */
  switchMs: number
  /** ms between spawns */
  spawnMs: number
  /** px/s a mark rises */
  riseSpeed: number
  /** mark width in px */
  size: number
  /** how many distinct shapes are in play, taken from the front of SHAPES */
  shapeCount: number
  sound: boolean
  /** listen for spoken marks alongside tapping */
  voice: boolean
  /** BCP-47 tag for the recogniser and the word list; any pack code */
  voiceLang: string
}

export interface DifficultyPreset {
  label: string
  duration: number
  switchMs: number
  spawnMs: number
  riseSpeed: number
  size: number
  shapeCount: number
  xpMultiplier: number
  hint: string
  /** what this tier adds over the one below it */
  adds: string
}

/**
 * Every preset keeps the 5-second colour switch — that is the game's core rule.
 * Difficulty comes from how fast balloons rise, how thick the stream is, and
 * how small the targets get.
 */
/**
 * Shape, colour and finish always all count — no tier turns any of them off.
 * A harder tier widens the shape vocabulary and speeds the sky up, so the same
 * three-part check has to happen against more possibilities and less time.
 */
export const DIFFICULTY_PRESETS: Record<Exclude<Difficulty, 'custom'>, DifficultyPreset> = {
  easy:   { label: 'Easy',   duration: 60,  switchMs: DEFAULT_SWITCH_MS, spawnMs: 900, riseSpeed:  70, size: 92, shapeCount: 3, xpMultiplier: 1,   hint: '3 shapes · slow drift',      adds: '3 shapes to tell apart' },
  medium: { label: 'Medium', duration: 90,  switchMs: DEFAULT_SWITCH_MS, spawnMs: 650, riseSpeed: 100, size: 78, shapeCount: 5, xpMultiplier: 1.5, hint: '5 shapes · steady stream',   adds: '5 shapes' },
  hard:   { label: 'Hard',   duration: 90,  switchMs: DEFAULT_SWITCH_MS, spawnMs: 440, riseSpeed: 140, size: 66, shapeCount: 7,  xpMultiplier: 2,   hint: '7 shapes · fast rise',       adds: '7 shapes · faster' },
  expert: { label: 'Expert', duration: 120, switchMs: DEFAULT_SWITCH_MS, spawnMs: 320, riseSpeed: 185, size: 56, shapeCount: 10,  xpMultiplier: 3,   hint: 'all 10 shapes · swarm',      adds: 'all 10 shapes · smallest' },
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

export const MIN_SHAPES = 2
export const MAX_SHAPES = SHAPES.length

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
    shapeCount: p.shapeCount,
    // input preferences belong to the player, not the tier
    sound: custom.sound,
    voice: custom.voice,
    voiceLang: custom.voiceLang,
  }
}

/** The shapes a round actually draws from. */
export function activeShapes(cfg: GameConfig): ShapeDef[] {
  return SHAPES.slice(0, Math.max(MIN_SHAPES, Math.min(MAX_SHAPES, cfg.shapeCount)))
}

function sameTarget(a: Target, b: Target): boolean {
  return a.colorId === b.colorId && a.shapeId === b.shapeId && a.finish === b.finish
}

export function randomTarget(cfg: GameConfig, notThis?: Target): Target {
  const shapes = activeShapes(cfg)
  const pick = (): Target => ({
    colorId: COLORS[Math.floor(Math.random() * COLORS.length)].id,
    shapeId: shapes[Math.floor(Math.random() * shapes.length)].id,
    finish: FINISHES[Math.floor(Math.random() * FINISHES.length)].id,
  })
  for (let i = 0; i < 32; i++) {
    const t = pick()
    if (!notThis || !sameTarget(t, notThis)) return t
  }
  return pick()
}

/**
 * A figure counts only when shape, colour and finish all line up. Two of three
 * is not a partial match — it is a different object.
 */
export function matchesTarget(mark: Pick<Balloon, 'colorId' | 'shapeId' | 'finish'>, t: Target): boolean {
  return mark.colorId === t.colorId && mark.shapeId === t.shapeId && mark.finish === t.finish
}

/* ── Balloons ──────────────────────────────────────────────── */

export interface Balloon {
  id: number
  colorId: ColorId
  shapeId: ShapeId
  finish: Finish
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

/** regular polygons read best in a square box */
export const BALLOON_ASPECT = 1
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

/**
 * Odds that a spawn is deliberately the exact colour-and-shape being asked for.
 * With up to 8 shapes across 3 colours there are 24 combinations, so pure chance
 * would leave a five-second window with nothing to hit.
 */
export const TARGET_SPAWN_BIAS = 0.32

export function makeBalloon(cfg: GameConfig, arenaW: number, arenaH: number, target: Target): Balloon {
  const width = cfg.size * (0.85 + Math.random() * 0.3)
  const height = width * BALLOON_ASPECT
  const swayAmp = 12 + Math.random() * 26
  const margin = width / 2 + swayAmp + 8
  const shapes = activeShapes(cfg)
  const onTarget = Math.random() < TARGET_SPAWN_BIAS
  const anyFinish = () => FINISHES[Math.floor(Math.random() * FINISHES.length)].id
  return {
    id: nextId++,
    colorId: onTarget ? target.colorId : COLORS[Math.floor(Math.random() * COLORS.length)].id,
    shapeId: onTarget ? target.shapeId : shapes[Math.floor(Math.random() * shapes.length)].id,
    finish: onTarget ? target.finish : anyFinish(),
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
  shapeCount: DIFFICULTY_PRESETS.medium.shapeCount,
  sound: true,
  voice: false,
  voiceLang: 'en-US',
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
