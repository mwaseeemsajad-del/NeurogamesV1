import { motion } from 'framer-motion'
import { animations } from '@/styles/animations'

export default function Achievements() {
  return (
    <motion.div variants={animations.slideUp} initial="initial" animate="animate">
      <h1 className="text-2xl font-bold font-[var(--font-display)] text-[var(--text-primary)]">Achievements</h1>
      <p className="text-[var(--text-muted)] mt-2">Coming soon</p>
    </motion.div>
  )
}
