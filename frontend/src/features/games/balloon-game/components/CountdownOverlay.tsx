import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

interface Props {
  onDone: () => void
}

const TICKS = ['3', '2', '1', 'POP!']

export function CountdownOverlay({ onDone }: Props) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (index >= TICKS.length) {
      onDone()
      return
    }
    const t = setTimeout(() => setIndex(i => i + 1), index === TICKS.length - 1 ? 500 : 800)
    return () => clearTimeout(t)
  }, [index, onDone])

  const label = TICKS[index]
  if (label === undefined) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'absolute', inset: 0, zIndex: 45, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(9,9,15,0.55)', backdropFilter: 'blur(6px)', pointerEvents: 'none' }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={label}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.7, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          style={{
            fontSize: label === 'POP!' ? '68px' : '112px',
            fontWeight: 900,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.04em',
            color: label === 'POP!' ? '#38BDF8' : '#FAFAFA',
            textShadow: '0 0 46px rgba(56,189,248,0.5)',
            lineHeight: 1,
          }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  )
}
