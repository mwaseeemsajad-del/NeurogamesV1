import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { User, Bell, Database, LogOut, Download, Trash2, Check, Accessibility } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import { AVATAR_OPTIONS } from '@/services/userStorage'
import { getSessions, clearSessions } from '@/services/gameStorage'
import { clearAchievements } from '@/services/achievements'
import { clearNotifications } from '@/services/notifications'

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <motion.div variants={animations.slideUp}
      style={{ borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden' }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Icon size={14} color="rgba(255,255,255,0.4)" />
        <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA' }}>{title}</p>
      </div>
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {children}
      </div>
    </motion.div>
  )
}

function Toggle({ on, onChange, label, description }: { on: boolean; onChange: (v: boolean) => void; label: string; description: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>{label}</p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        style={{ width: '42px', height: '24px', borderRadius: '99px', position: 'relative', flexShrink: 0, cursor: 'pointer', background: on ? 'linear-gradient(135deg, #7C3AED, #A78BFA)' : 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)', transition: 'background 0.2s' }}
      >
        <span style={{ position: 'absolute', top: '2px', left: on ? '20px' : '2px', width: '18px', height: '18px', borderRadius: '50%', background: '#fff', transition: 'left 0.18s ease', boxShadow: '0 1px 4px rgba(0,0,0,0.4)' }} />
      </button>
    </div>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const user = useAppStore(s => s.user)
  const settings = useAppStore(s => s.settings)
  const updateProfile = useAppStore(s => s.updateProfile)
  const setSettings = useAppStore(s => s.setSettings)
  const logout = useAppStore(s => s.logout)
  const refresh = useAppStore(s => s.refresh)

  const [username, setUsername] = useState(user?.username ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [avatar, setAvatar] = useState(user?.avatarEmoji ?? AVATAR_OPTIONS[0])
  const [saved, setSaved] = useState(false)

  function handleSaveProfile() {
    const name = username.trim()
    if (name.length < 2) return
    updateProfile({ username: name, bio: bio.trim(), avatarEmoji: avatar })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleExport() {
    const payload = {
      exportedAt: new Date().toISOString(),
      user,
      sessions: getSessions(),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `neurogames-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleClearGameData() {
    if (!window.confirm('Delete all game sessions, achievements, and notifications? Your profile stays. This cannot be undone.')) return
    clearSessions()
    clearAchievements()
    clearNotifications()
    refresh()
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
    color: '#FAFAFA', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', outline: 'none',
  }

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '720px', paddingBottom: '32px' }}
    >
      <motion.div variants={animations.slideUp}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Settings</h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>Profile, preferences, and your data</p>
      </motion.div>

      {/* Profile */}
      <Section icon={User} title="Profile">
        <div>
          <label htmlFor="settings-username" style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', marginBottom: '7px' }}>Name</label>
          <input id="settings-username" type="text" value={username} maxLength={24} onChange={e => setUsername(e.target.value)} style={inputStyle} />
        </div>
        <div>
          <label htmlFor="settings-bio" style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', marginBottom: '7px' }}>Bio</label>
          <textarea id="settings-bio" value={bio} maxLength={140} rows={2} onChange={e => setBio(e.target.value)}
            placeholder="Say something about yourself…"
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
        </div>
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', marginBottom: '7px' }}>Avatar</p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {AVATAR_OPTIONS.map(emoji => {
              const selected = avatar === emoji
              return (
                <button key={emoji} onClick={() => setAvatar(emoji)} aria-pressed={selected}
                  style={{ width: '42px', height: '42px', borderRadius: '11px', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: selected ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)', border: `1px solid ${selected ? 'rgba(167,139,250,0.6)' : 'rgba(255,255,255,0.08)'}`, transition: 'all 0.15s' }}>
                  {emoji}
                </button>
              )
            })}
          </div>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleSaveProfile}
          disabled={username.trim().length < 2}
          style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 22px', borderRadius: '11px', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: saved ? 'linear-gradient(135deg, #059669, #34D399)' : 'linear-gradient(135deg, #6D28D9, #7C3AED)', border: 'none', cursor: username.trim().length < 2 ? 'default' : 'pointer', opacity: username.trim().length < 2 ? 0.5 : 1, transition: 'background 0.2s' }}>
          {saved ? <><Check size={14} /> Saved</> : 'Save Profile'}
        </motion.button>
      </Section>

      {/* Preferences */}
      <Section icon={Bell} title="Preferences">
        <Toggle
          on={settings.notificationsEnabled}
          onChange={v => setSettings({ notificationsEnabled: v })}
          label="In-app notifications"
          description="Achievement unlocks, level-ups, and streak milestones"
        />
        <Toggle
          on={settings.reducedMotion}
          onChange={v => setSettings({ reducedMotion: v })}
          label="Reduce motion"
          description="Minimise animations across the app"
        />
        {settings.reducedMotion && (
          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
            <Accessibility size={12} /> Applies to new page loads.
          </p>
        )}
      </Section>

      {/* Data */}
      <Section icon={Database} title="Your data">
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
          Everything — profile, sessions, achievements — is stored locally in this browser. Nothing is uploaded.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleExport}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
            <Download size={13} /> Export data (JSON)
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={handleClearGameData}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, color: '#F87171', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.18)', cursor: 'pointer' }}>
            <Trash2 size={13} /> Clear game data
          </motion.button>
        </div>
      </Section>

      {/* Account */}
      <Section icon={LogOut} title="Account">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.75)' }}>Log out</p>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>
              Removes your profile from this device. Game data stays until you clear it.
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '10px 20px', borderRadius: '10px', fontSize: '12px', fontWeight: 800, color: '#F87171', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)', cursor: 'pointer', flexShrink: 0 }}>
            <LogOut size={13} /> Log out
          </motion.button>
        </div>
      </Section>
    </motion.div>
  )
}
