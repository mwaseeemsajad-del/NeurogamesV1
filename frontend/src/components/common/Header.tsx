import { Bell, Search, Flame } from 'lucide-react'
import { motion } from 'framer-motion'

export function Header() {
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

        {/* Streak */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '5px 12px',
          borderRadius: '8px',
          background: 'rgba(245,158,11,0.1)',
          border: '1px solid rgba(245,158,11,0.2)',
        }}>
          <Flame size={13} style={{ color: '#F59E0B' }} />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#F59E0B' }}>7</span>
          <span style={{ fontSize: '11px', color: 'rgba(245,158,11,0.6)' }}>day streak</span>
        </div>

        {/* Bell */}
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          style={{
            position: 'relative',
            width: '36px', height: '36px',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.4)',
            cursor: 'pointer',
          }}
        >
          <Bell size={15} />
          <span style={{
            position: 'absolute', top: '7px', right: '7px',
            width: '6px', height: '6px',
            borderRadius: '50%',
            background: '#A78BFA',
            boxShadow: '0 0 6px #8B5CF6',
            outline: '2px solid #09090F',
          }} />
        </motion.button>

        {/* Avatar pill */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '9px',
            padding: '5px 14px 5px 5px',
            borderRadius: '9px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            cursor: 'pointer',
          }}
        >
          <div style={{
            width: '28px', height: '28px',
            borderRadius: '7px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', fontWeight: 800, color: '#fff',
            background: 'linear-gradient(135deg, #7C3AED, #A78BFA)',
            flexShrink: 0,
          }}>
            M
          </div>
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#FAFAFA', lineHeight: 1 }}>Muneeb</p>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', marginTop: '2px' }}>Level 10</p>
          </div>
        </motion.button>

      </div>
    </header>
  )
}
