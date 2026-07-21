import { create } from 'zustand'
import type { UserProfile, AppSettings } from '@/services/userStorage'
import { getUser, createUser, updateUser, removeUser, getSettings, updateSettings } from '@/services/userStorage'
import type { AppNotification } from '@/services/notifications'
import { getNotifications, getUnreadCount, markAllRead } from '@/services/notifications'
import { syncProgress } from '@/services/achievements'
import { SESSIONS_CHANGED_EVENT } from '@/services/gameStorage'

interface AppState {
  user: UserProfile | null
  settings: AppSettings
  notifications: AppNotification[]
  unreadCount: number
  /** bumps whenever session data changes — use as a useMemo dep for derived stats */
  sessionsVersion: number

  login: (username: string, avatarEmoji: string) => void
  logout: () => void
  updateProfile: (patch: Partial<Pick<UserProfile, 'username' | 'avatarEmoji' | 'bio'>>) => void
  setSettings: (patch: Partial<AppSettings>) => void
  markNotificationsRead: () => void
  refresh: () => void
}

export const useAppStore = create<AppState>((set, get) => ({
  user: getUser(),
  settings: getSettings(),
  notifications: getNotifications(),
  unreadCount: getUnreadCount(),
  sessionsVersion: 0,

  login: (username, avatarEmoji) => {
    const user = createUser(username, avatarEmoji)
    set({ user })
    get().refresh()
  },

  logout: () => {
    removeUser()
    set({ user: null })
  },

  updateProfile: patch => {
    const user = updateUser(patch)
    if (user) set({ user })
  },

  setSettings: patch => {
    set({ settings: updateSettings(patch) })
  },

  markNotificationsRead: () => {
    markAllRead()
    set({ notifications: getNotifications(), unreadCount: 0 })
  },

  refresh: () => {
    syncProgress()
    set(state => ({
      notifications: getNotifications(),
      unreadCount: getUnreadCount(),
      sessionsVersion: state.sessionsVersion + 1,
    }))
  },
}))

// keep the store live: game finishes anywhere → achievements/notifications/stats update
window.addEventListener(SESSIONS_CHANGED_EVENT, () => {
  useAppStore.getState().refresh()
})

// evaluate once on app boot (catches streak/achievement changes since last visit)
if (getUser()) {
  useAppStore.getState().refresh()
}
