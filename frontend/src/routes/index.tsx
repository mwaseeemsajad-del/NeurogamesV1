import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from '@/layouts/MainLayout'
import { ROUTES } from '@/constants'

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

export function AppRoutes() {
  return (
    <Routes>
      {/* ── Fullscreen game routes (no sidebar) ── */}
      <Route path="/play/color-pattern"    element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><ColorPattern /></Suspense>} />
      <Route path="/play/number-sequence"  element={<Suspense fallback={<div style={{ background: '#09090F', minHeight: '100svh' }} />}><NumberSequence /></Suspense>} />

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
    </Routes>
  )
}
