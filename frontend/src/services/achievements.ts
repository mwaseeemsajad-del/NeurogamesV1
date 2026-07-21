import type { AchievementTier, AchievementCategory } from '@/types'
import type { PlayerStats } from './statsEngine'
import { computeStats } from './statsEngine'
import { addNotification } from './notifications'

const UNLOCKS_KEY = 'neurogames_achievements'
const META_KEY = 'neurogames_progress_meta'

export interface AchievementDef {
  id: string
  name: string
  description: string
  icon: string
  tier: AchievementTier
  category: AchievementCategory
  target: number
  progress: (s: PlayerStats) => number
}

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // Performance
  { id: 'first-game',   name: 'First Steps',      description: 'Finish your first game',                icon: '🎮', tier: 'bronze',    category: 'performance', target: 1,   progress: s => s.gamesPlayed },
  { id: 'games-10',     name: 'Warming Up',       description: 'Finish 10 games',                       icon: '🔥', tier: 'bronze',    category: 'performance', target: 10,  progress: s => s.gamesPlayed },
  { id: 'games-50',     name: 'Dedicated Mind',   description: 'Finish 50 games',                       icon: '💪', tier: 'silver',    category: 'performance', target: 50,  progress: s => s.gamesPlayed },
  { id: 'games-100',    name: 'Century Club',     description: 'Finish 100 games',                      icon: '💯', tier: 'gold',      category: 'performance', target: 100, progress: s => s.gamesPlayed },
  { id: 'perfect-1',    name: 'Flawless',         description: 'Finish a game with 100% accuracy',      icon: '✨', tier: 'silver',    category: 'performance', target: 1,   progress: s => s.perfectSessions },
  { id: 'perfect-10',   name: 'Perfectionist',    description: '10 games with 100% accuracy',           icon: '💎', tier: 'platinum',  category: 'performance', target: 10,  progress: s => s.perfectSessions },
  { id: 'explorer',     name: 'Explorer',         description: 'Play 4 different games',                icon: '🗺️', tier: 'silver',    category: 'performance', target: 4,   progress: s => s.distinctGames },

  // Skill (XP)
  { id: 'xp-1k',        name: 'Spark',            description: 'Earn 1,000 total XP',                   icon: '⚡', tier: 'bronze',    category: 'skill', target: 1_000,   progress: s => s.totalXp },
  { id: 'xp-5k',        name: 'Charged Up',       description: 'Earn 5,000 total XP',                   icon: '🔋', tier: 'silver',    category: 'skill', target: 5_000,   progress: s => s.totalXp },
  { id: 'xp-25k',       name: 'Powerhouse',       description: 'Earn 25,000 total XP',                  icon: '🌩️', tier: 'gold',      category: 'skill', target: 25_000,  progress: s => s.totalXp },
  { id: 'xp-100k',      name: 'Neural Titan',     description: 'Earn 100,000 total XP',                 icon: '🧬', tier: 'legendary', category: 'skill', target: 100_000, progress: s => s.totalXp },
  { id: 'level-5',      name: 'Level 5',          description: 'Reach player level 5',                  icon: '🏅', tier: 'bronze',    category: 'skill', target: 5,       progress: s => s.level },
  { id: 'level-10',     name: 'Level 10',         description: 'Reach player level 10',                 icon: '🎖️', tier: 'gold',      category: 'skill', target: 10,      progress: s => s.level },

  // Streak
  { id: 'streak-3',     name: 'On a Roll',        description: '3-day play streak',                     icon: '📆', tier: 'bronze',    category: 'streak', target: 3,  progress: s => Math.max(s.currentStreak, s.bestStreak) },
  { id: 'streak-7',     name: 'Week Warrior',     description: '7-day play streak',                     icon: '🗓️', tier: 'silver',    category: 'streak', target: 7,  progress: s => Math.max(s.currentStreak, s.bestStreak) },
  { id: 'streak-30',    name: 'Iron Habit',       description: '30-day play streak',                    icon: '🏆', tier: 'diamond',   category: 'streak', target: 30, progress: s => Math.max(s.currentStreak, s.bestStreak) },
]

type UnlockMap = Record<string, number> // id → unlockedAt timestamp

function loadUnlocks(): UnlockMap {
  try {
    return JSON.parse(localStorage.getItem(UNLOCKS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

interface ProgressMeta {
  lastNotifiedLevel: number
  lastNotifiedStreak: number
}

function loadMeta(): ProgressMeta {
  try {
    return { lastNotifiedLevel: 1, lastNotifiedStreak: 0, ...JSON.parse(localStorage.getItem(META_KEY) ?? '{}') }
  } catch {
    return { lastNotifiedLevel: 1, lastNotifiedStreak: 0 }
  }
}

export interface AchievementState extends AchievementDef {
  current: number
  unlockedAt: number | null
}

export function getAchievements(stats: PlayerStats = computeStats()): AchievementState[] {
  const unlocks = loadUnlocks()
  return ACHIEVEMENT_DEFS.map(def => ({
    ...def,
    current: Math.min(def.progress(stats), def.target),
    unlockedAt: unlocks[def.id] ?? null,
  }))
}

/**
 * Evaluate everything against current stats. Unlocks new achievements and emits
 * notifications for unlocks, level-ups, and streak growth. Returns newly unlocked defs.
 */
export function syncProgress(): AchievementDef[] {
  const stats = computeStats()
  const unlocks = loadUnlocks()
  const newly: AchievementDef[] = []

  for (const def of ACHIEVEMENT_DEFS) {
    if (unlocks[def.id]) continue
    if (def.progress(stats) >= def.target) {
      unlocks[def.id] = Date.now()
      newly.push(def)
      addNotification('achievement', `Achievement unlocked: ${def.name}`, `${def.icon} ${def.description}`)
    }
  }
  if (newly.length > 0) localStorage.setItem(UNLOCKS_KEY, JSON.stringify(unlocks))

  const meta = loadMeta()
  let metaChanged = false
  if (stats.level > meta.lastNotifiedLevel) {
    addNotification('levelup', `Level up! You reached Level ${stats.level}`, `${stats.totalXp.toLocaleString()} XP total — keep training.`)
    meta.lastNotifiedLevel = stats.level
    metaChanged = true
  }
  if (stats.currentStreak > meta.lastNotifiedStreak && stats.currentStreak >= 2) {
    addNotification('streak', `${stats.currentStreak}-day streak!`, 'Come back tomorrow to keep it alive.')
    meta.lastNotifiedStreak = stats.currentStreak
    metaChanged = true
  } else if (stats.currentStreak < meta.lastNotifiedStreak) {
    meta.lastNotifiedStreak = stats.currentStreak
    metaChanged = true
  }
  if (metaChanged) localStorage.setItem(META_KEY, JSON.stringify(meta))

  return newly
}

export function clearAchievements(): void {
  localStorage.removeItem(UNLOCKS_KEY)
  localStorage.removeItem(META_KEY)
}

export const TIER_COLORS: Record<AchievementTier, string> = {
  bronze:    '#D97706',
  silver:    '#9CA3AF',
  gold:      '#F59E0B',
  platinum:  '#67E8F9',
  diamond:   '#A78BFA',
  legendary: '#F472B6',
}
