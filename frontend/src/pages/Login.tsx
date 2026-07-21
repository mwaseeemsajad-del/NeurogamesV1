import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Brain, ArrowRight } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { AVATAR_OPTIONS } from '@/services/userStorage'
import { ROUTES } from '@/constants'

export default function Login() {
  const navigate = useNavigate()
  const login = useAppStore(s => s.login)
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState(AVATAR_OPTIONS[0])
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const name = username.trim()
    if (name.length < 2) {
      setError('Name needs at least 2 characters')
      return
    }
    if (name.length > 20) {
      setError('Name must be 20 characters or fewer')
      return
    }
    login(name, avatar)
    navigate(ROUTES.DASHBOARD, { replace: true })
  }

  return (
    <div style={{ minHeight: '100svh', background: 'radial-gradient(ellipse at 50% 20%, rgba(124,58,237,0.14) 0%, #09090F 60%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '24px', padding: '40px 32px', borderRadius: '24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', textAlign: 'center' }}>
          <div style={{ width: '58px', height: '58px', borderRadius: '16px', background: 'var(--purple, #7C3AED)', boxShadow: '0 0 32px rgba(124,58,237,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Brain size={28} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Welcome to NeuroGames
            </h1>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
              Create your local profile to start training.<br />Everything is stored on this device.
            </p>
          </div>
        </div>

        {/* Username */}
        <div>
          <label htmlFor="username" style={{ display: 'block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '8px' }}>
            Your name
          </label>
          <input
            id="username"
            type="text"
            value={username}
            maxLength={24}
            autoFocus
            onChange={e => { setUsername(e.target.value); setError('') }}
            placeholder="e.g. Muneeb"
            style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, color: '#FAFAFA', background: 'rgba(255,255,255,0.05)', border: `1px solid ${error ? 'rgba(248,113,113,0.5)' : 'rgba(255,255,255,0.1)'}`, outline: 'none', transition: 'border-color 0.15s' }}
            onFocus={e => { if (!error) e.currentTarget.style.borderColor = 'rgba(124,58,237,0.55)' }}
            onBlur={e => { if (!error) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
          />
          {error && <p style={{ fontSize: '11px', color: '#F87171', marginTop: '6px' }}>{error}</p>}
        </div>

        {/* Avatar picker */}
        <div>
          <p style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '8px' }}>
            Pick an avatar
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }}>
            {AVATAR_OPTIONS.map(emoji => {
              const selected = avatar === emoji
              return (
                <motion.button
                  key={emoji}
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setAvatar(emoji)}
                  aria-pressed={selected}
                  style={{ aspectRatio: '1', borderRadius: '12px', fontSize: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: selected ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)', border: `1px solid ${selected ? 'rgba(167,139,250,0.6)' : 'rgba(255,255,255,0.08)'}`, boxShadow: selected ? '0 0 16px rgba(124,58,237,0.3)' : 'none', transition: 'all 0.15s' }}
                >
                  {emoji}
                </motion.button>
              )
            })}
          </div>
        </div>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: '0 0 24px rgba(124,58,237,0.4)', border: 'none', cursor: 'pointer' }}
        >
          Start Training <ArrowRight size={16} />
        </motion.button>

        <p style={{ textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.2)', lineHeight: 1.6 }}>
          No account or internet needed — your profile and progress live in this browser.
        </p>
      </motion.form>
    </div>
  )
}
