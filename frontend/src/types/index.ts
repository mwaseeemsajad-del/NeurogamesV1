// User & Profile
export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  bio?: string
  level: number
  xp: number
  brainAge: number
  brainStrengthScore: number
  streak: number
  createdAt: string
  subscription: 'free' | 'premium' | 'pro'
}

// Skills
export type SkillId = 'memory' | 'focus' | 'logic' | 'reaction' | 'pattern' | 'problem' | 'creativity' | 'learning'

export interface Skill {
  id: SkillId
  name: string
  level: number
  xp: number
  xpToNext: number
  color: string
}

// Games
export interface Game {
  id: string
  name: string
  description: string
  thumbnail: string
  skills: SkillId[]
  difficulty: 'easy' | 'medium' | 'hard' | 'expert'
  duration: number // seconds
  isPremium: boolean
  tags: string[]
}

export interface GameSession {
  id: string
  gameId: string
  userId: string
  score: number
  duration: number
  xpEarned: number
  accuracy: number
  completedAt: string
}

// Achievements
export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'legendary'
export type AchievementCategory = 'streak' | 'skill' | 'performance' | 'social' | 'premium' | 'event'

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  tier: AchievementTier
  category: AchievementCategory
  progress: number
  maxProgress: number
  unlockedAt?: string
}

// Brain Analytics
export interface BrainSnapshot {
  date: string
  brainAge: number
  brainStrengthScore: number
  skillScores: Record<SkillId, number>
}

// Leaderboard
export interface LeaderboardEntry {
  rank: number
  user: Pick<User, 'id' | 'username' | 'avatar' | 'level'>
  score: number
  brainAge: number
  change: number // rank change
}
