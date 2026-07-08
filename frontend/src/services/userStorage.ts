const USER_KEY = 'neurogames_user'
const SETTINGS_KEY = 'neurogames_settings'

export interface UserProfile {
  id: string
  username: string
  avatarEmoji: string
  bio: string
  createdAt: number
}

export interface AppSettings {
  notificationsEnabled: boolean
  reducedMotion: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  reducedMotion: false,
}

export const AVATAR_OPTIONS = ['🧠', '⚡', '🎯', '🔮', '🌟', '🦉', '🐉', '🚀', '🎮', '🌊', '🔥', '🍀']

export function getUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as UserProfile) : null
  } catch {
    return null
  }
}

export function createUser(username: string, avatarEmoji: string): UserProfile {
  const user: UserProfile = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    username: username.trim(),
    avatarEmoji,
    bio: '',
    createdAt: Date.now(),
  }
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

export function updateUser(patch: Partial<Pick<UserProfile, 'username' | 'avatarEmoji' | 'bio'>>): UserProfile | null {
  const user = getUser()
  if (!user) return null
  const next = { ...user, ...patch }
  localStorage.setItem(USER_KEY, JSON.stringify(next))
  return next
}

/** Logout removes the profile only — game data stays on the device. */
export function removeUser(): void {
  localStorage.removeItem(USER_KEY)
}

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) } : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const next = { ...getSettings(), ...patch }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  return next
}
