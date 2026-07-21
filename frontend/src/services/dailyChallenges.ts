import { getSessions } from './gameStorage'
import type { StoredSession } from './gameStorage'

export interface ChallengeDef {
  id: string
  title: string
  description: string
  icon: string
  target: number
  xpReward: number
  progress: (today: StoredSession[]) => number
}

const CHALLENGE_POOL: ChallengeDef[] = [
  { id: 'play-3',      title: 'Triple Play',     description: 'Finish 3 games today',                icon: '🎮', target: 3,   xpReward: 60, progress: t => t.length },
  { id: 'xp-150',      title: 'XP Hunter',       description: 'Earn 150 XP today',                   icon: '⚡', target: 150, xpReward: 50, progress: t => t.reduce((s, x) => s + x.xpEarned, 0) },
  { id: 'acc-85',      title: 'Sharp Shooter',   description: 'Finish a game with 85%+ accuracy',    icon: '🎯', target: 1,   xpReward: 70, progress: t => t.filter(s => s.accuracy >= 85).length },
  { id: 'perfect',     title: 'Zero Mistakes',   description: 'Get 100% accuracy in any game',       icon: '✨', target: 1,   xpReward: 90, progress: t => t.filter(s => s.accuracy === 100).length },
  { id: 'distinct-2',  title: 'Variety Pack',    description: 'Play 2 different games today',        icon: '🧩', target: 2,   xpReward: 55, progress: t => new Set(t.map(s => s.gameId)).size },
  { id: 'memory-1',    title: 'Memory Workout',  description: 'Finish a memory game today',          icon: '🧠', target: 1,   xpReward: 45, progress: t => t.filter(s => s.skills.includes('memory')).length },
  { id: 'focus-1',     title: 'Deep Focus',      description: 'Finish a focus game today',           icon: '🔍', target: 1,   xpReward: 45, progress: t => t.filter(s => s.skills.includes('focus')).length },
]

const CHALLENGES_PER_DAY = 3

// deterministic hash so the same date always yields the same challenge set
function hashDate(dateKey: string): number {
  let h = 0
  for (let i = 0; i < dateKey.length; i++) {
    h = (h * 31 + dateKey.charCodeAt(i)) >>> 0
  }
  return h
}

export interface DailyChallenge extends ChallengeDef {
  current: number
  completed: boolean
}

export function getDailyChallenges(): DailyChallenge[] {
  const now = new Date()
  const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  const seed = hashDate(dateKey)

  const picked: ChallengeDef[] = []
  const pool = [...CHALLENGE_POOL]
  let s = seed
  while (picked.length < CHALLENGES_PER_DAY && pool.length > 0) {
    s = (s * 1103515245 + 12345) >>> 0
    picked.push(pool.splice(s % pool.length, 1)[0])
  }

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const today = getSessions().filter(x => x.timestamp >= todayStart)

  return picked.map(def => {
    const current = Math.min(def.progress(today), def.target)
    return { ...def, current, completed: current >= def.target }
  })
}
