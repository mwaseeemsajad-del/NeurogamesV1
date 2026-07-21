import { MotionConfig } from 'framer-motion'
import { AppRoutes } from '@/routes'
import { useAppStore } from '@/store/useAppStore'

export default function App() {
  const reducedMotion = useAppStore(s => s.settings.reducedMotion)
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <AppRoutes />
    </MotionConfig>
  )
}
