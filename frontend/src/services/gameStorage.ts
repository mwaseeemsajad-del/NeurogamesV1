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

export function saveSession(session: Omit<StoredSession, 'id'>): void {
  const sessions = load()
  sessions.push({ ...session, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` })
  save(sessions)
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

export function clearSessions(): void {
  localStorage.removeItem(KEY)
}
