import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { MainLayout } from '@/layouts/MainLayout'
import { ROUTES } from '@/constants'
import { useAppStore } from '@/store/useAppStore'

const Login          = lazy(() => import('@/pages/Login'))
const Dashboard      = lazy(() => import('@/pages/Dashboard'))
const Games          = lazy(() => import('@/pages/Games'))
const Profile        = lazy(() => import('@/pages/Profile'))
const Leaderboard    = lazy(() => import('@/pages/Leaderboard'))
const Achievements   = lazy(() => import('@/pages/Achievements'))
const Analytics      = lazy(() => import('@/pages/Analytics'))
const Settings       = lazy(() => import('@/pages/Settings'))
const Subscription   = lazy(() => import('@/pages/Subscription'))
const Social         = lazy(() => import('@/pages/Social'))
const AiCoach        = lazy(() => import('@/pages/AiCoach'))
const ColorPattern   = lazy(() => import('@/features/games/color-pattern/ColorPatternGame'))
const NumberSequence = lazy(() => import('@/features/games/number-sequence/NumberSequenceGame'))
const NumberRecall   = lazy(() => import('@/features/games/number-recall/NumberRecallGame'))
const MemoryPalace   = lazy(() => import('@/features/games/memory-palace/MemoryPalaceGame'))
const NeuralRush     = lazy(() => import('@/features/games/neural-rush/NeuralRushGame'))
const WordWeave      = lazy(() => import('@/features/games/word-weave/WordWeaveGame'))
const FocusFlow      = lazy(() => import('@/features/games/focus-flow/FocusFlowGame'))
const ColorSequence  = lazy(() => import('@/features/games/color-sequence/ColorSequenceGame'))
const BalloonGame    = lazy(() => import('@/features/games/balloon-game/BalloonGame'))

function PageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%',
        border: '2px solid transparent',
        borderTopColor: '#7C3AED',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

/** Gate: no local profile → login screen. */
function RequireUser() {
  const user = useAppStore(s => s.user)
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><Login /></Suspense>} />

      <Route element={<RequireUser />}>
      {/* ── Fullscreen game routes (no sidebar) ── */}
      <Route path="/play/color-pattern"    element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><ColorPattern /></Suspense>} />
      <Route path="/play/number-sequence"  element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><NumberSequence /></Suspense>} />
      <Route path="/play/number-recall"    element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><NumberRecall /></Suspense>} />
      <Route path="/play/memory-palace"    element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><MemoryPalace /></Suspense>} />
      <Route path="/play/neural-rush"      element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><NeuralRush /></Suspense>} />
      <Route path="/play/word-weave"       element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><WordWeave /></Suspense>} />
      <Route path="/play/focus-flow"       element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><FocusFlow /></Suspense>} />
      <Route path="/play/color-sequence"   element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><ColorSequence /></Suspense>} />
      <Route path="/play/balloon-game"     element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><BalloonGame /></Suspense>} />

      {/* ── Main app (with sidebar) ── */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        <Route path={ROUTES.DASHBOARD}    element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
        <Route path={ROUTES.GAMES}        element={<Suspense fallback={<PageLoader />}><Games /></Suspense>} />
        <Route path={ROUTES.PROFILE}      element={<Suspense fallback={<PageLoader />}><Profile /></Suspense>} />
        <Route path={ROUTES.LEADERBOARD}  element={<Suspense fallback={<PageLoader />}><Leaderboard /></Suspense>} />
        <Route path={ROUTES.ACHIEVEMENTS} element={<Suspense fallback={<PageLoader />}><Achievements /></Suspense>} />
        <Route path={ROUTES.ANALYTICS}    element={<Suspense fallback={<PageLoader />}><Analytics /></Suspense>} />
        <Route path={ROUTES.SETTINGS}      element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
        <Route path={ROUTES.SUBSCRIPTION}  element={<Suspense fallback={<PageLoader />}><Subscription /></Suspense>} />
        <Route path={ROUTES.SOCIAL}        element={<Suspense fallback={<PageLoader />}><Social /></Suspense>} />
        <Route path={ROUTES.AI_COACH}      element={<Suspense fallback={<PageLoader />}><AiCoach /></Suspense>} />
      </Route>
      </Route>
    </Routes>
  )
}
