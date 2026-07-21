import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Search, Flame, User, LogOut, Trophy, Zap, TrendingUp } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store/useAppStore'
import { computeStats } from '@/services/statsEngine'
import type { NotificationType } from '@/services/notifications'
import { ROUTES } from '@/constants'

const NOTIF_ICONS: Record<NotificationType, { icon: React.ElementType; color: string }> = {
  achievement: { icon: Trophy,     color: '#F59E0B' },
  levelup:     { icon: Zap,        color: '#A78BFA' },
  streak:      { icon: Flame,      color: '#F97316' },
  system:      { icon: TrendingUp, color: '#67E8F9' },
}

function timeAgo(ts: number): string {
  const mins = Math.floor((Date.now() - ts) / 60_000)
  if (mins < 1) return 'now'
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

export function Header() {
  const navigate = useNavigate()
  const user = useAppStore(s => s.user)
  const notifications = useAppStore(s => s.notifications)
  const unreadCount = useAppStore(s => s.unreadCount)
  const markRead = useAppStore(s => s.markNotificationsRead)
  const logout = useAppStore(s => s.logout)
  const sessionsVersion = useAppStore(s => s.sessionsVersion)

  const stats = useMemo(() => computeStats(), [sessionsVersion])

  const [bellOpen, setBellOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const bellRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // close popovers on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false)
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function toggleBell() {
    const next = !bellOpen
    setBellOpen(next)
    if (next && unreadCount > 0) markRead()
  }

  function handleLogout() {
    setMenuOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  const streakColor = stats.currentStreak > 0 ? '#F59E0B' : 'rgba(255,255,255,0.3)'

  return (
    <header
      style={{
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: '12px',
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        zIndex: 30,
        background: 'rgba(9,9,15,0.9)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Search — takes available space, max 400px */}
      <div style={{ position: 'relative', flex: '1 1 0', maxWidth: '400px' }}>
        <Search
          size={13}
          style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)',
            color: 'rgba(255,255,255,0.25)',
            pointerEvents: 'none',
          }}
        />
        <input
          type="text"
          placeholder="Search games, skills..."
          style={{
            width: '100%',
            paddingLeft: '36px',
            paddingRight: '14px',
            paddingTop: '8px',
            paddingBottom: '8px',
            borderRadius: '9px',
            fontSize: '13px',
            color: 'rgba(255,255,255,0.65)',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            outline: 'none',
            transition: 'border-color 150ms, background 150ms',
          }}
          onFocus={e => {
            e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'
            e.currentTarget.style.background = 'rgba(124,58,237,0.07)'
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
          }}
        />
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>

        {/* Streak — real, from session history */}
        <div
          title={stats.currentStreak > 0 ? `Best streak: ${stats.bestStreak} days` : 'Play a game today to start a streak'}
          style={{
            display: 'flex', alignItems: 'center', gap: '5px',
            padding: '5px 12px',
            borderRadius: '8px',
            background: stats.currentStreak > 0 ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${stats.currentStreak > 0 ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.08)'}`,
          }}
        >
          <Flame size={13} style={{ color: streakColor }} />
          <span style={{ fontSize: '13px', fontWeight: 700, color: streakColor }}>{stats.currentStreak}</span>
          <span style={{ fontSize: '11px', color: stats.currentStreak > 0 ? 'rgba(245,158,11,0.6)' : 'rgba(255,255,255,0.25)' }}>day streak</span>
        </div>

        {/* Bell + notification panel */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={toggleBell}
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            style={{
              position: 'relative',
              width: '36px', height: '36px',
              borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: bellOpen ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${bellOpen ? 'rgba(124,58,237,0.35)' : 'rgba(255,255,255,0.08)'}`,
              color: 'rgba(255,255,255,0.4)',
              cursor: 'pointer',
            }}
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: '4px', right: '4px',
                minWidth: '14px', height: '14px', padding: '0 3px',
                borderRadius: '99px',
                background: '#A78BFA',
                boxShadow: '0 0 6px #8B5CF6',
                outline: '2px solid #09090F',
                fontSize: '9px', fontWeight: 800, color: '#09090F',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {bellOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  width: '320px', maxHeight: '400px', overflowY: 'auto',
                  borderRadius: '14px',
                  background: 'rgba(17,17,23,0.98)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                  zIndex: 50,
                }}
              >
                <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <p style={{ fontSize: '12px', fontWeight: 700, color: '#FAFAFA' }}>Notifications</p>
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                    <p style={{ fontSize: '20px', marginBottom: '8px' }}>🔔</p>
                    <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>
                      Nothing yet. Achievements, level-ups, and streak milestones will show up here.
                    </p>
                  </div>
                ) : (
                  notifications.slice(0, 20).map(n => {
                    const { icon: Icon, color } = NOTIF_ICONS[n.type]
                    return (
                      <div key={n.id} style={{ display: 'flex', gap: '10px', padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ width: '30px', height: '30px', borderRadius: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}18`, border: `1px solid ${color}30` }}>
                          <Icon size={13} color={color} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '12px', fontWeight: 600, color: '#FAFAFA', lineHeight: 1.4 }}>{n.title}</p>
                          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px', lineHeight: 1.4 }}>{n.body}</p>
                        </div>
                        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', flexShrink: 0 }}>{timeAgo(n.timestamp)}</span>
                      </div>
                    )
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User pill + menu */}
        <div ref={menuRef} style={{ position: 'relative' }}>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setMenuOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: '9px',
              padding: '5px 14px 5px 5px',
              borderRadius: '9px',
              background: menuOpen ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${menuOpen ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.08)'}`,
              cursor: 'pointer',
            }}
          >
            <div style={{
              width: '28px', height: '28px',
              borderRadius: '7px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '15px',
              background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
              flexShrink: 0,
            }}>
              {user?.avatarEmoji ?? '👤'}
            </div>
            <div style={{ textAlign: 'left' }}>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA', lineHeight: 1 }}>{user?.username ?? 'Player'}</p>
              <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>Level {stats.level}</p>
            </div>
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  width: '180px',
                  borderRadius: '12px',
                  background: 'rgba(17,17,23,0.98)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                  overflow: 'hidden',
                  zIndex: 50,
                }}
              >
                <button
                  onClick={() => { setMenuOpen(false); navigate(ROUTES.PROFILE) }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.7)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                >
                  <User size={14} /> Profile
                </button>
                <button
                  onClick={handleLogout}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', fontSize: '13px', fontWeight: 600, color: '#F87171', background: 'none', border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer', textAlign: 'left' }}
                >
                  <LogOut size={14} /> Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  )
}
