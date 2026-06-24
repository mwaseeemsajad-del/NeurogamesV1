import type { SkillId } from '@/types'

export const SKILL_META: Record<SkillId, { name: string; color: string; icon: string }> = {
  memory:     { name: 'Memory',           color: '#818CF8', icon: '🧠' },
  focus:      { name: 'Focus',            color: '#67E8F9', icon: '🎯' },
  logic:      { name: 'Logic',            color: '#6EE7B7', icon: '⚡' },
  reaction:   { name: 'Reaction',         color: '#FCA5A5', icon: '🔥' },
  pattern:    { name: 'Pattern',          color: '#F9A8D4', icon: '🔮' },
  problem:    { name: 'Problem Solving',  color: '#C4B5FD', icon: '💡' },
  creativity: { name: 'Creativity',       color: '#FCD34D', icon: '✨' },
  learning:   { name: 'Learning Speed',   color: '#5EEAD4', icon: '📈' },
}

export const XP_PER_LEVEL = 1000
export const MAX_STREAK_DAYS = 365

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  GAMES: '/games',
  PROFILE: '/profile',
  LEADERBOARD: '/leaderboard',
  ACHIEVEMENTS: '/achievements',
  ANALYTICS: '/analytics',
  SETTINGS: '/settings',
  SOCIAL: '/social',
  SUBSCRIPTION: '/subscription',
  AI_COACH: '/ai-coach',
} as const
