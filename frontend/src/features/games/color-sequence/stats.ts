import type { GameConfig, SessionSummary } from './types'

const KEY = 'neurogames_color_sequence_history'

export interface StoredColorSession {
  id: string
  timestamp: number
  difficulty: string
  length: number
  reps: number
  inputMethod: string
  score: number
  maxScore: number
  correct: number
  incorrect: number
  missed: number
  perfectRounds: number
  longestPerfectSequence: number
  avgResponseMs: number
}

function load(): StoredColorSession[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function addColorSession(config: GameConfig, summary: SessionSummary): StoredColorSession {
  const session: StoredColorSession = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    timestamp: Date.now(),
    difficulty: config.difficulty,
    length: config.length,
    reps: summary.rounds.length,
    inputMethod: config.inputMethod,
    score: summary.score,
    maxScore: summary.maxScore,
    correct: summary.correct,
    incorrect: summary.incorrect,
    missed: summary.missed,
    perfectRounds: summary.perfectRounds,
    longestPerfectSequence: summary.longestPerfectSequence,
    avgResponseMs: summary.avgResponseMs,
  }
  const sessions = load()
  sessions.push(session)
  localStorage.setItem(KEY, JSON.stringify(sessions.slice(-300)))
  return session
}

export function getColorSessions(): StoredColorSession[] {
  return load().sort((a, b) => b.timestamp - a.timestamp)
}

export interface ColorStats {
  totalSessions: number
  totalReps: number
  personalBest: number
  averageScore: number
  totalCorrect: number
  totalIncorrect: number
  totalMissed: number
  longestPerfectSequence: number
  avgResponseMs: number
  /** oldest → newest, for trend graphs */
  ratingHistory: { score: number; maxScore: number; timestamp: number }[]
}

export function getColorStats(limit = 30): ColorStats {
  const sessions = load()
  const n = sessions.length
  return {
    totalSessions: n,
    totalReps: sessions.reduce((s, x) => s + x.reps, 0),
    personalBest: sessions.reduce((m, x) => Math.max(m, x.score), 0),
    averageScore: n ? Math.round(sessions.reduce((s, x) => s + x.score, 0) / n) : 0,
    totalCorrect: sessions.reduce((s, x) => s + x.correct, 0),
    totalIncorrect: sessions.reduce((s, x) => s + x.incorrect, 0),
    totalMissed: sessions.reduce((s, x) => s + x.missed, 0),
    longestPerfectSequence: sessions.reduce((m, x) => Math.max(m, x.longestPerfectSequence), 0),
    avgResponseMs: n ? Math.round(sessions.reduce((s, x) => s + x.avgResponseMs, 0) / n) : 0,
    ratingHistory: sessions
      .slice(-limit)
      .map(x => ({ score: x.score, maxScore: x.maxScore, timestamp: x.timestamp })),
  }
}

export function clearColorSessions(): void {
  localStorage.removeItem(KEY)
}
