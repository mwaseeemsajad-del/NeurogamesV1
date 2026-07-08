import { getSessions } from './gameStorage'
import type { StoredSession } from './gameStorage'
import type { Skill, SkillId } from '@/types'
import { SKILL_META, XP_PER_LEVEL } from '@/constants'

export const SKILL_XP_PER_LEVEL = 500

function dayKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function daysAgoKey(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export interface PlayerStats {
  totalXp: number
  level: number
  xpIntoLevel: number
  xpForLevel: number
  gamesPlayed: number
  avgAccuracy: number
  currentStreak: number
  bestStreak: number
  playedToday: boolean
  todayXp: number
  todaySessions: number
  weekXp: number
  distinctGames: number
  perfectSessions: number
  totalSeconds: number
}

export function computeStats(sessions: StoredSession[] = getSessions()): PlayerStats {
  const totalXp = sessions.reduce((s, x) => s + x.xpEarned, 0)
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1
  const xpIntoLevel = totalXp % XP_PER_LEVEL

  const playedDays = new Set(sessions.map(s => dayKey(s.timestamp)))
  const playedToday = playedDays.has(daysAgoKey(0))

  // current streak: consecutive days ending today (or yesterday if today not yet played)
  let currentStreak = 0
  let cursor = playedToday ? 0 : 1
  while (playedDays.has(daysAgoKey(cursor))) {
    currentStreak++
    cursor++
  }

  // best streak: longest consecutive run over all history
  const sortedDayTimes = [...playedDays]
    .map(k => {
      const [y, m, d] = k.split('-').map(Number)
      return new Date(y, m, d).getTime()
    })
    .sort((a, b) => a - b)
  let bestStreak = 0
  let run = 0
  const DAY = 24 * 60 * 60 * 1000
  for (let i = 0; i < sortedDayTimes.length; i++) {
    run = i > 0 && sortedDayTimes[i] - sortedDayTimes[i - 1] === DAY ? run + 1 : 1
    bestStreak = Math.max(bestStreak, run)
  }

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todaySessionsList = sessions.filter(s => s.timestamp >= todayStart.getTime())
  const weekStart = Date.now() - 7 * DAY

  return {
    totalXp,
    level,
    xpIntoLevel,
    xpForLevel: XP_PER_LEVEL,
    gamesPlayed: sessions.length,
    avgAccuracy: sessions.length ? Math.round(sessions.reduce((s, x) => s + x.accuracy, 0) / sessions.length) : 0,
    currentStreak,
    bestStreak,
    playedToday,
    todayXp: todaySessionsList.reduce((s, x) => s + x.xpEarned, 0),
    todaySessions: todaySessionsList.length,
    weekXp: sessions.filter(s => s.timestamp >= weekStart).reduce((s, x) => s + x.xpEarned, 0),
    distinctGames: new Set(sessions.map(s => s.gameId)).size,
    perfectSessions: sessions.filter(s => s.accuracy === 100).length,
    totalSeconds: sessions.reduce((s, x) => s + (x.durationSeconds ?? 0), 0),
  }
}

/** Real per-skill levels — XP split evenly across each session's trained skills. */
export function computeSkills(sessions: StoredSession[] = getSessions()): Skill[] {
  const xpBySkill: Partial<Record<SkillId, number>> = {}
  for (const s of sessions) {
    if (s.skills.length === 0) continue
    const share = s.xpEarned / s.skills.length
    for (const skill of s.skills) {
      const id = skill as SkillId
      xpBySkill[id] = (xpBySkill[id] ?? 0) + share
    }
  }
  return (Object.keys(SKILL_META) as SkillId[]).map(id => {
    const xp = Math.round(xpBySkill[id] ?? 0)
    return {
      id,
      name: SKILL_META[id].name,
      level: Math.floor(xp / SKILL_XP_PER_LEVEL) + 1,
      xp,
      xpToNext: SKILL_XP_PER_LEVEL - (xp % SKILL_XP_PER_LEVEL),
      color: SKILL_META[id].color,
    }
  })
}
