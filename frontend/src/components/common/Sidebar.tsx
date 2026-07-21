import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Gamepad2, User, Trophy, BarChart3,
  Settings, Users, Bot, Crown, ChevronLeft, Zap, Brain,
} from 'lucide-react'
import { ROUTES } from '@/constants'
import { useAppStore } from '@/store/useAppStore'
import { computeStats } from '@/services/statsEngine'

const NAV_MAIN = [
  { icon: LayoutDashboard, label: 'Dashboard',   path: ROUTES.DASHBOARD },
  { icon: Gamepad2,        label: 'Games',        path: ROUTES.GAMES },
  { icon: BarChart3,       label: 'Analytics',    path: ROUTES.ANALYTICS },
  { icon: Trophy,          label: 'Achievements', path: ROUTES.ACHIEVEMENTS },
  { icon: Trophy,          label: 'Leaderboard',  path: ROUTES.LEADERBOARD },
  { icon: Users,           label: 'Social',       path: ROUTES.SOCIAL },
  { icon: Bot,             label: 'AI Coach',     path: ROUTES.AI_COACH, isPremium: true },
]

const NAV_BOTTOM = [
  { icon: User,     label: 'Profile',  path: ROUTES.PROFILE },
  { icon: Crown,    label: 'Upgrade',  path: ROUTES.SUBSCRIPTION, isUpgrade: true },
  { icon: Settings, label: 'Settings', path: ROUTES.SETTINGS },
]

function NavItem({
  icon: Icon, label, path, collapsed, isPremium, isUpgrade,
}: {
  icon: React.ElementType
  label: string
  path: string
  collapsed: boolean
  isPremium?: boolean
  isUpgrade?: boolean
}) {
  return (
    <NavLink to={path}>
      {({ isActive }) => (
        <div
          className="relative flex items-center rounded-[10px] transition-all duration-150 select-none group"
          style={{
            gap: '10px',
            padding: collapsed ? '9px 0' : '9px 12px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: isActive ? 'rgba(124,58,237,0.16)' : 'transparent',
            color: isUpgrade
              ? 'var(--gold)'
              : isActive
                ? '#fff'
                : 'rgba(255,255,255,0.42)',
          }}
        >
          {/* Active purple left bar */}
          {isActive && (
            <motion.div
              layoutId="nav-bar"
              className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full"
              style={{ background: 'var(--purple-light)' }}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            />
          )}

          <Icon
            size={18}
            strokeWidth={isActive ? 2.2 : 1.8}
            style={{
              flexShrink: 0,
              color: isActive
                ? 'var(--purple-light)'
                : isUpgrade
                  ? 'var(--gold)'
                  : 'inherit',
            }}
          />

          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.14 }}
                className="flex items-center flex-1 min-w-0"
                style={{ gap: '8px' }}
              >
                <span className="text-[13px] font-medium truncate flex-1">{label}</span>
                {isPremium && (
                  <span
                    className="text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      color: 'var(--gold)',
                      background: 'rgba(245,158,11,0.12)',
                      border: '1px solid rgba(245,158,11,0.22)',
                    }}
                  >
                    PRO
                  </span>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tooltip when collapsed */}
          {collapsed && (
            <div
              className="absolute left-full ml-3 px-3 py-1.5 rounded-[8px] text-[12px] font-medium text-white whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-md)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}
            >
              {label}
            </div>
          )}
        </div>
      )}
    </NavLink>
  )
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const sessionsVersion = useAppStore(s => s.sessionsVersion)
  const stats = useMemo(() => computeStats(), [sessionsVersion])
  const xpPct = Math.round((stats.xpIntoLevel / stats.xpForLevel) * 100)

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 252 }}
      transition={{ type: 'spring', stiffness: 420, damping: 40 }}
      className="relative flex flex-col h-full overflow-hidden flex-shrink-0"
      style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--border)' }}
    >
      {/* ── Logo ─────────────────────────────────── */}
      <div
        className="flex items-center flex-shrink-0"
        style={{
          height: '64px',
          padding: collapsed ? '0 14px' : '0 16px',
          gap: '10px',
          borderBottom: '1px solid var(--border)',
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
      >
        <div
          className="flex-shrink-0 flex items-center justify-center rounded-[10px]"
          style={{
            width: '34px',
            height: '34px',
            background: 'var(--purple)',
            boxShadow: '0 0 16px rgba(124,58,237,0.4)',
          }}
        >
          <Brain size={17} color="white" />
        </div>

        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.14 }}
            >
              <p
                className="font-extrabold leading-none tracking-tight"
                style={{ fontSize: '14px', color: 'var(--text)', fontFamily: 'var(--font-display)' }}
              >
                NeuroGames
              </p>
              <p
                className="font-medium mt-[3px]"
                style={{ fontSize: '10px', color: 'var(--text-3)' }}
              >
                Train your brain
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Main nav ──────────────────────────────── */}
      <nav
        className="flex-1 overflow-y-auto overflow-x-hidden"
        style={{ padding: '8px 8px 4px' }}
      >
        <AnimatePresence>
          {!collapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                fontSize: '9px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: 'rgba(255,255,255,0.18)',
                padding: '10px 12px 6px',
              }}
            >
              Main
            </motion.p>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {NAV_MAIN.map((item) => (
            <NavItem key={item.path} {...item} collapsed={collapsed} />
          ))}
        </div>
      </nav>

      {/* ── XP bar ────────────────────────────────── */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              margin: '0 10px 10px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'rgba(124,58,237,0.1)',
              border: '1px solid rgba(124,58,237,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Zap size={11} color="var(--purple-light)" />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>Level {stats.level}</span>
              <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--text-3)' }}>{stats.xpIntoLevel.toLocaleString()} / {stats.xpForLevel.toLocaleString()}</span>
            </div>
            <div style={{ height: '5px', background: 'rgba(255,255,255,0.07)', borderRadius: '99px', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpPct}%` }}
                transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                style={{
                  height: '100%',
                  borderRadius: '99px',
                  background: 'linear-gradient(90deg, var(--purple), var(--purple-light))',
                  boxShadow: '0 0 8px rgba(124,58,237,0.6)',
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom nav ────────────────────────────── */}
      <div style={{ padding: '4px 8px 8px', borderTop: '1px solid var(--border)' }}>
        <AnimatePresence>
          {!collapsed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                fontSize: '9px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: 'rgba(255,255,255,0.18)',
                padding: '8px 12px 4px',
              }}
            >
              Account
            </motion.p>
          )}
        </AnimatePresence>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {NAV_BOTTOM.map((item) => (
            <NavItem key={item.path} {...item} collapsed={collapsed} />
          ))}
        </div>
      </div>

      {/* ── Collapse toggle ───────────────────────── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          position: 'absolute',
          top: '20px',
          right: '-11px',
          width: '22px',
          height: '22px',
          borderRadius: '99px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-md)',
          color: 'rgba(255,255,255,0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 20,
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
      >
        <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronLeft size={11} />
        </motion.div>
      </button>
    </motion.aside>
  )
}
