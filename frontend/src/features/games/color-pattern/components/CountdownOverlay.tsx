import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  onDone: () => void
}

export function CountdownOverlay({ onDone }: Props) {
  const [count, setCount] = useState<number | 'GO'>(3)

  useEffect(() => {
    const steps: Array<number | 'GO'> = [3, 2, 1, 'GO']
    let i = 0
    const tick = () => {
      i++
      if (i < steps.length) {
        setCount(steps[i])
        if (steps[i] === 'GO') {
          setTimeout(onDone, 700)
        } else {
          setTimeout(tick, 900)
        }
      }
    }
    const t = setTimeout(tick, 900)
    return () => clearTimeout(t)
  }, [onDone])

  const isGo = count === 'GO'

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 50,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(9,9,15,0.75)',
      backdropFilter: 'blur(8px)',
    }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={String(count)}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          style={{ textAlign: 'center' }}
        >
          <div style={{
            fontSize: isGo ? '5rem' : '7rem',
            fontWeight: 900,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            background: isGo
              ? 'linear-gradient(135deg, #34D399, #2DD4BF)'
              : 'linear-gradient(135deg, #A78BFA, #7C3AED)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: `drop-shadow(0 0 ${isGo ? '30' : '20'}px ${isGo ? '#34D39980' : '#7C3AED80'})`,
          }}>
            {count}
          </div>
          {!isGo && (
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.35)', marginTop: '16px', fontWeight: 500 }}>
              Get ready…
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
