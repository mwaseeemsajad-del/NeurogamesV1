import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, LogOut } from 'lucide-react'

interface PauseButtonProps {
  onClick: () => void
}

export function PauseButton({ onClick }: PauseButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      aria-label="Pause game"
      style={{
        position: 'absolute', top: '16px', left: '50%', transform: 'translateX(-50%)',
        zIndex: 30,
        width: '38px', height: '38px', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        backdropFilter: 'blur(8px)',
        color: 'rgba(255,255,255,0.6)',
        cursor: 'pointer',
      }}
    >
      <Pause size={15} />
    </motion.button>
  )
}

interface PauseOverlayProps {
  onResume: () => void
  onRestart: () => void
  onExit: () => void
}

export function PauseOverlay({ onResume, onRestart, onExit }: PauseOverlayProps) {
  const btns = [
    { icon: Play,      label: 'Resume',  action: onResume,  primary: true  },
    { icon: RotateCcw, label: 'Restart', action: onRestart, primary: false },
    { icon: LogOut,    label: 'Exit',    action: onExit,    primary: false },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(9,9,15,0.8)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        style={{
          width: '320px',
          borderRadius: '20px',
          padding: '32px 24px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>⏸</div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            Game Paused
          </h2>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.38)', marginTop: '6px' }}>Take a breath. You got this.</p>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {btns.map(({ icon: Icon, label, action, primary }) => (
            <motion.button
              key={label}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={action}
              style={{
                width: '100%', padding: '12px 16px',
                borderRadius: '12px',
                display: 'flex', alignItems: 'center', gap: '12px',
                fontSize: '14px', fontWeight: 700,
                cursor: 'pointer', border: 'none',
                background: primary
                  ? 'linear-gradient(135deg, #7C3AED, #A78BFA)'
                  : 'rgba(255,255,255,0.06)',
                color: primary ? '#fff' : 'rgba(255,255,255,0.7)',
                boxShadow: primary ? '0 0 20px rgba(124,58,237,0.3)' : 'none',
              }}
            >
              <Icon size={16} />
              {label}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
