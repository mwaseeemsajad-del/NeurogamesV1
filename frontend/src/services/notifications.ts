import { getSettings } from './userStorage'

const KEY = 'neurogames_notifications'
const MAX_NOTIFICATIONS = 50

export type NotificationType = 'achievement' | 'levelup' | 'streak' | 'system'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  body: string
  timestamp: number
  read: boolean
}

function load(): AppNotification[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

function save(list: AppNotification[]): void {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_NOTIFICATIONS)))
}

export function getNotifications(): AppNotification[] {
  return load().sort((a, b) => b.timestamp - a.timestamp)
}

export function getUnreadCount(): number {
  return load().filter(n => !n.read).length
}

export function addNotification(type: NotificationType, title: string, body: string): void {
  if (!getSettings().notificationsEnabled) return
  const list = load()
  list.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    title,
    body,
    timestamp: Date.now(),
    read: false,
  })
  save(list)
}

export function markAllRead(): void {
  save(load().map(n => ({ ...n, read: true })))
}

export function clearNotifications(): void {
  localStorage.removeItem(KEY)
}
