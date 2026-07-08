const KEY = 'neurogames_sessions'

export interface StoredSession {
  id: string
  gameId: string
  gameName: string
  score: number
  xpEarned: number
  accuracy: number
  difficulty: string
  timestamp: number
  skills: string[]
  mistakes?: number
  durationSeconds?: number
}

function load(): StoredSession[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(sessions: StoredSession[]): void {
  localStorage.setItem(KEY, JSON.stringify(sessions.slice(-200)))
}

/** Fired on window after every saved session so live views can refresh. */
export const SESSIONS_CHANGED_EVENT = 'neurogames:sessions-changed'

export function saveSession(session: Omit<StoredSession, 'id'>): void {
  const sessions = load()
  sessions.push({ ...session, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` })
  save(sessions)
  window.dispatchEvent(new Event(SESSIONS_CHANGED_EVENT))
}

export function getSessions(): StoredSession[] {
  return load().sort((a, b) => b.timestamp - a.timestamp)
}

export function getRecentSessions(limit = 10): StoredSession[] {
  return getSessions().slice(0, limit)
}

export function getTotalXP(): number {
  return load().reduce((sum, s) => sum + s.xpEarned, 0)
}

export function getGamesPlayed(): number {
  return load().length
}

export function getBestScore(gameId: string): number {
  return load().filter(s => s.gameId === gameId).reduce((best, s) => Math.max(best, s.score), 0)
}

export function getAverageAccuracy(): number {
  const sessions = load()
  if (sessions.length === 0) return 0
  return Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / sessions.length)
}

export interface GameBreakdown {
  gameId: string
  gameName: string
  plays: number
  bestScore: number
  avgAccuracy: number
  totalXp: number
  lastPlayed: number
}

export function getGameBreakdown(): GameBreakdown[] {
  const byGame = new Map<string, StoredSession[]>()
  for (const s of load()) {
    const list = byGame.get(s.gameId) ?? []
    list.push(s)
    byGame.set(s.gameId, list)
  }
  return Array.from(byGame.values())
    .map(list => ({
      gameId: list[0].gameId,
      gameName: list[0].gameName,
      plays: list.length,
      bestScore: list.reduce((b, s) => Math.max(b, s.score), 0),
      avgAccuracy: Math.round(list.reduce((sum, s) => sum + s.accuracy, 0) / list.length),
      totalXp: list.reduce((sum, s) => sum + s.xpEarned, 0),
      lastPlayed: list.reduce((t, s) => Math.max(t, s.timestamp), 0),
    }))
    .sort((a, b) => b.plays - a.plays)
}

export interface DailyActivity {
  date: string       // YYYY-MM-DD
  label: string      // short weekday label
  sessions: number
  xp: number
}

export function getDailyActivity(days = 14): DailyActivity[] {
  const sessions = load()
  const out: DailyActivity[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const start = d.getTime()
    const end = start + 24 * 60 * 60 * 1000
    const daySessions = sessions.filter(s => s.timestamp >= start && s.timestamp < end)
    out.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      sessions: daySessions.length,
      xp: daySessions.reduce((sum, s) => sum + s.xpEarned, 0),
    })
  }
  return out
}

/** XP per skill — each session's XP is split evenly across its trained skills. */
export function getSkillXP(): Record<string, number> {
  const out: Record<string, number> = {}
  for (const s of load()) {
    if (s.skills.length === 0) continue
    const share = s.xpEarned / s.skills.length
    for (const skill of s.skills) {
      out[skill] = (out[skill] ?? 0) + share
    }
  }
  for (const k of Object.keys(out)) out[k] = Math.round(out[k])
  return out
}

/** Accuracy of the most recent sessions, oldest first — for trend display. */
export function getAccuracyTrend(limit = 20): { accuracy: number; gameName: string; timestamp: number }[] {
  return getSessions()
    .slice(0, limit)
    .reverse()
    .map(s => ({ accuracy: s.accuracy, gameName: s.gameName, timestamp: s.timestamp }))
}

export function clearSessions(): void {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new Event(SESSIONS_CHANGED_EVENT))
}
