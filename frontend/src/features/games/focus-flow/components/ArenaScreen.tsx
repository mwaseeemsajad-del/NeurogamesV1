import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X, Zap } from 'lucide-react'
import type { Difficulty, OrbData, RoundPhase } from '../types'
import { DIFFICULTY_CONFIGS, HIGHLIGHT_TIME, MAX_FAILED, ORB_RADIUS, getRoundOrbCount, getRoundSpeed } from '../types'

const HUD_CLEARANCE = 96      // orbs spawn below the HUD strip
const REVEAL_MS = 1600        // how long the green/red/amber reveal stays on screen

const PHASE_HINTS: Record<RoundPhase, string> = {
  highlight: 'Memorize the glowing orbs',
  tracking: 'Track them…',
  picking: 'Pick the targets',
}

const PHASE_HINT_COLORS: Record<RoundPhase, string> = {
  highlight: '#A78BFA',
  tracking: 'rgba(255,255,255,0.35)',
  picking: '#67E8F9',
}

function makeOrbs(count: number, targets: number, speed: number, w: number, h: number): OrbData[] {
  const orbs: OrbData[] = []
  const margin = ORB_RADIUS * 2
  for (let i = 0; i < count; i++) {
    let x = w / 2
    let y = h / 2
    for (let attempt = 0; attempt < 40; attempt++) {
      x = margin + Math.random() * Math.max(1, w - margin * 2)
      y = HUD_CLEARANCE + margin + Math.random() * Math.max(1, h - HUD_CLEARANCE - margin * 2 - 60)
      if (orbs.every(o => Math.hypot(o.x - x, o.y - y) > ORB_RADIUS * 2.6)) break
    }
    const angle = Math.random() * Math.PI * 2
    const spd = speed * (0.85 + Math.random() * 0.3)
    orbs.push({ id: i + 1, x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd, speed: spd, isTarget: false, selected: false })
  }
  // Fisher–Yates shuffle to pick target indices
  const idxs = orbs.map((_, i) => i)
  for (let i = idxs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[idxs[i], idxs[j]] = [idxs[j], idxs[i]]
  }
  idxs.slice(0, targets).forEach(i => { orbs[i].isTarget = true })
  return orbs
}

interface Props {
  difficulty: Difficulty
  round: number
  totalRounds: number
  streak: number
  failedRounds: number
  videoUrl: string | null
  paused: boolean
  onRoundComplete: (correctPicks: number) => void
}

export function ArenaScreen({ difficulty, round, totalRounds, streak, failedRounds, videoUrl, paused, onRoundComplete }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const targetCount = cfg.targetCount
  const trackingTime = cfg.trackingTime

  const [subPhase, setSubPhase] = useState<RoundPhase>('highlight')
  const [selectedCount, setSelectedCount] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [trackLeft, setTrackLeft] = useState(trackingTime)
  const [, forceRender] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const orbsRef = useRef<OrbData[]>([])
  const orbDivRefs = useRef<Map<number, HTMLDivElement>>(new Map())
  const barRef = useRef<HTMLDivElement>(null)
  const animRef = useRef(0)
  const lastTimeRef = useRef(0)
  const elapsedRef = useRef(0)     // seconds accumulated inside the current sub-phase; survives pause
  const subPhaseRef = useRef<RoundPhase>('highlight')
  const pausedRef = useRef(paused)
  const trackLeftRef = useRef(trackingTime)
  const revealedRef = useRef(false)
  const correctRef = useRef(0)

  /* ── Spawn orbs once per round (component is keyed by round) ── */
  useEffect(() => {
    const rect = containerRef.current?.getBoundingClientRect()
    const w = rect?.width ?? window.innerWidth
    const h = rect?.height ?? window.innerHeight
    orbsRef.current = makeOrbs(
      getRoundOrbCount(difficulty, round - 1),
      targetCount,
      getRoundSpeed(difficulty, round - 1),
      w, h,
    )
    forceRender(n => n + 1)
  }, [difficulty, round, targetCount])

  /* ── One rAF loop drives highlight timing + tracking physics ── */
  const loop = useCallback((ts: number) => {
    if (pausedRef.current) return

    const dt = Math.min((ts - (lastTimeRef.current || ts)) / 1000, 0.05)
    lastTimeRef.current = ts

    const container = containerRef.current
    if (!container) { animRef.current = requestAnimationFrame(loop); return }
    const { width, height } = container.getBoundingClientRect()

    elapsedRef.current += dt

    if (subPhaseRef.current === 'highlight') {
      if (elapsedRef.current >= HIGHLIGHT_TIME) {
        elapsedRef.current = 0
        subPhaseRef.current = 'tracking'
        trackLeftRef.current = trackingTime
        setTrackLeft(trackingTime)
        setSubPhase('tracking')
      }
      animRef.current = requestAnimationFrame(loop)
      return
    }

    // tracking — drift, repel, bounce
    const orbs = orbsRef.current
    const minDist = ORB_RADIUS * 2.2
    for (let i = 0; i < orbs.length; i++) {
      for (let j = i + 1; j < orbs.length; j++) {
        const dx = orbs[j].x - orbs[i].x
        const dy = orbs[j].y - orbs[i].y
        const dist = Math.hypot(dx, dy) || 1
        if (dist < minDist) {
          const push = ((minDist - dist) / minDist) * 220 * dt
          const nx = dx / dist
          const ny = dy / dist
          orbs[i].vx -= nx * push; orbs[i].vy -= ny * push
          orbs[j].vx += nx * push; orbs[j].vy += ny * push
        }
      }
    }

    orbs.forEach(orb => {
      // repulsion only steers — restore constant cruise speed
      const spd = Math.hypot(orb.vx, orb.vy)
      if (spd > 0) {
        orb.vx = (orb.vx / spd) * orb.speed
        orb.vy = (orb.vy / spd) * orb.speed
      }

      orb.x += orb.vx * dt
      orb.y += orb.vy * dt

      if (orb.x < ORB_RADIUS) { orb.x = ORB_RADIUS; orb.vx = Math.abs(orb.vx) }
      if (orb.x > width - ORB_RADIUS) { orb.x = width - ORB_RADIUS; orb.vx = -Math.abs(orb.vx) }
      if (orb.y < ORB_RADIUS) { orb.y = ORB_RADIUS; orb.vy = Math.abs(orb.vy) }
      if (orb.y > height - ORB_RADIUS) { orb.y = height - ORB_RADIUS; orb.vy = -Math.abs(orb.vy) }

      // Direct DOM update — no React re-render per frame
      const el = orbDivRefs.current.get(orb.id)
      if (el) {
        el.style.left = `${orb.x - ORB_RADIUS}px`
        el.style.top = `${orb.y - ORB_RADIUS}px`
      }
    })

    // countdown
    const remaining = Math.max(0, trackingTime - elapsedRef.current)
    if (barRef.current) barRef.current.style.width = `${(remaining / trackingTime) * 100}%`
    const secs = Math.ceil(remaining)
    if (secs !== trackLeftRef.current) {
      trackLeftRef.current = secs
      setTrackLeft(secs)
    }

    if (elapsedRef.current >= trackingTime) {
      subPhaseRef.current = 'picking'
      setSubPhase('picking')   // orbs freeze — loop stops here
      return
    }

    animRef.current = requestAnimationFrame(loop)
  }, [trackingTime])

  /* ── Pause / resume: cancel rAF, reset timestamp so dt doesn't jump ── */
  useEffect(() => {
    pausedRef.current = paused
    cancelAnimationFrame(animRef.current)
    if (!paused && subPhaseRef.current !== 'picking') {
      lastTimeRef.current = 0
      animRef.current = requestAnimationFrame(loop)
    }
  }, [paused, loop])

  /* ── Cleanup on unmount ── */
  useEffect(() => () => cancelAnimationFrame(animRef.current), [])

  /* ── Keep orbs inside the arena when the window resizes ── */
  useEffect(() => {
    const onResize = () => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return
      orbsRef.current.forEach(orb => {
        orb.x = Math.min(Math.max(orb.x, ORB_RADIUS), Math.max(ORB_RADIUS, rect.width - ORB_RADIUS))
        orb.y = Math.min(Math.max(orb.y, ORB_RADIUS), Math.max(ORB_RADIUS, rect.height - ORB_RADIUS))
        const el = orbDivRefs.current.get(orb.id)
        if (el) {
          el.style.left = `${orb.x - ORB_RADIUS}px`
          el.style.top = `${orb.y - ORB_RADIUS}px`
        }
      })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  /* ── After reveal, wait (pause-aware) then report the round ── */
  useEffect(() => {
    if (!revealed) return
    let elapsed = 0
    const iv = setInterval(() => {
      if (pausedRef.current) return
      elapsed += 100
      if (elapsed >= REVEAL_MS) {
        clearInterval(iv)
        onRoundComplete(correctRef.current)
      }
    }, 100)
    return () => clearInterval(iv)
  }, [revealed, onRoundComplete])

  function handleOrbClick(id: number) {
    if (subPhaseRef.current !== 'picking' || revealedRef.current || pausedRef.current) return
    const orbs = orbsRef.current
    const orb = orbs.find(o => o.id === id)
    if (!orb) return
    if (!orb.selected && orbs.filter(o => o.selected).length >= targetCount) return
    orb.selected = !orb.selected
    setSelectedCount(orbs.filter(o => o.selected).length)
  }

  function handleConfirm() {
    if (revealedRef.current) return
    revealedRef.current = true
    correctRef.current = orbsRef.current.filter(o => o.selected && o.isTarget).length
    setRevealed(true)
  }

  const pct = trackLeft / trackingTime
  const timerColor = pct > 0.5 ? '#34D399' : pct > 0.25 ? '#F59E0B' : '#F87171'
  const canPick = subPhase === 'picking' && !revealed

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100vw', height: '100svh', overflow: 'hidden', background: '#09090F', userSelect: 'none' }}
    >
      {/* Video bg + dark overlay */}
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {/* HUD */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, padding: '16px 24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', background: 'linear-gradient(to bottom, rgba(9,9,15,0.85), transparent)', pointerEvents: 'none' }}>
        {/* Left: round + failed dots + streak */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.3)' }}>Round {round} / {totalRounds}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '4px' }} aria-label={`${failedRounds} of ${MAX_FAILED} failed rounds`}>
              {Array.from({ length: MAX_FAILED }).map((_, i) => (
                <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: i < failedRounds ? '#F87171' : 'rgba(255,255,255,0.1)', border: `1px solid ${i < failedRounds ? 'rgba(248,113,113,0.8)' : 'rgba(255,255,255,0.18)'}` }} />
              ))}
            </div>
            {streak > 0 && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', color: '#FCD34D', background: 'rgba(252,211,77,0.1)', border: '1px solid rgba(252,211,77,0.25)' }}>
                <Zap size={10} /> ×{streak}
              </span>
            )}
          </div>
        </div>

        {/* Right: tracking countdown / status */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          {subPhase === 'tracking' ? (
            <>
              <span style={{ fontSize: '22px', fontWeight: 900, fontFamily: 'var(--font-display)', color: timerColor, lineHeight: 1 }}>{trackLeft}s</span>
              <div style={{ width: '100px', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden' }}>
                <div ref={barRef} style={{ height: '100%', width: '100%', background: timerColor, borderRadius: '99px', transition: 'background 400ms' }} />
              </div>
            </>
          ) : (
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.3)' }}>
              {subPhase === 'highlight' ? 'Get ready' : revealed ? 'Results' : `${selectedCount} / ${targetCount} picked`}
            </span>
          )}
        </div>
      </div>

      {/* Phase hint (below the centered pause button) */}
      <div style={{ position: 'absolute', top: '64px', left: 0, right: 0, textAlign: 'center', zIndex: 15, pointerEvents: 'none' }}>
        <AnimatePresence mode="wait">
          <motion.p
            key={`${subPhase}${revealed ? '-revealed' : ''}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: revealed ? 'rgba(255,255,255,0.35)' : PHASE_HINT_COLORS[subPhase] }}
          >
            {revealed ? 'Round result' : PHASE_HINTS[subPhase]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Orbs */}
      {orbsRef.current.map(orb => {
        const isCue = subPhase === 'highlight' && orb.isTarget
        const isSelected = orb.selected && !revealed
        const revealCorrect = revealed && orb.selected && orb.isTarget
        const revealWrong = revealed && orb.selected && !orb.isTarget
        const revealMissed = revealed && !orb.selected && orb.isTarget

        let border = '1.5px solid rgba(255,255,255,0.22)'
        let glow = `0 0 ${ORB_RADIUS * 0.7}px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.3)`
        if (isCue) { border = '2px solid rgba(196,181,253,0.9)'; glow = '0 0 30px rgba(167,139,250,0.85), inset 0 1px 0 rgba(255,255,255,0.35)' }
        if (isSelected) { border = '2px solid #A78BFA'; glow = '0 0 26px rgba(167,139,250,0.75), inset 0 1px 0 rgba(255,255,255,0.35)' }
        if (revealCorrect) { border = '2px solid #34D399'; glow = '0 0 28px rgba(52,211,153,0.75), inset 0 1px 0 rgba(255,255,255,0.3)' }
        if (revealWrong) { border = '2px solid #F87171'; glow = '0 0 28px rgba(248,113,113,0.75), inset 0 1px 0 rgba(255,255,255,0.3)' }
        if (revealMissed) { border = '2px dashed #F59E0B'; glow = '0 0 24px rgba(245,158,11,0.65), inset 0 1px 0 rgba(255,255,255,0.3)' }

        return (
          <div
            key={orb.id}
            ref={el => { if (el) orbDivRefs.current.set(orb.id, el) }}
            onClick={() => handleOrbClick(orb.id)}
            style={{
              position: 'absolute',
              left: orb.x - ORB_RADIUS,
              top: orb.y - ORB_RADIUS,
              width: ORB_RADIUS * 2,
              height: ORB_RADIUS * 2,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, rgba(196,181,253,0.9), #4C1D95 75%)',
              border,
              boxShadow: glow,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: canPick ? 'pointer' : 'default',
              zIndex: 10,
              transition: 'box-shadow 200ms ease, border-color 200ms ease',
            }}
          >
            {isCue && (
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.9, 0.25, 0.9] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', inset: '-9px', borderRadius: '50%', border: '3px solid #A78BFA', pointerEvents: 'none' }}
              />
            )}
            {isSelected && <Check size={20} color="#DDD6FE" strokeWidth={3} />}
            {revealCorrect && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }} style={{ display: 'flex' }}>
                <Check size={22} color="#34D399" strokeWidth={3} />
              </motion.span>
            )}
            {revealWrong && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }} style={{ display: 'flex' }}>
                <X size={22} color="#F87171" strokeWidth={3} />
              </motion.span>
            )}
          </div>
        )
      })}

      {/* Confirm */}
      <div style={{ position: 'absolute', bottom: '36px', left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 25, pointerEvents: 'none' }}>
        <AnimatePresence>
          {canPick && selectedCount === targetCount && (
            <motion.button
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleConfirm}
              style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px', borderRadius: '13px', fontSize: '14px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #6D28D9, #7C3AED, #A78BFA)', boxShadow: '0 0 24px rgba(124,58,237,0.45)', border: 'none', cursor: 'pointer' }}
            >
              <Check size={16} /> Confirm Picks
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom hint during picking */}
      {canPick && selectedCount < targetCount && (
        <p style={{ position: 'absolute', bottom: '44px', left: 0, right: 0, textAlign: 'center', fontSize: '11px', color: 'rgba(255,255,255,0.22)', zIndex: 15, pointerEvents: 'none' }}>
          Select {targetCount - selectedCount} more orb{targetCount - selectedCount === 1 ? '' : 's'} · click again to unselect
        </p>
      )}
    </div>
  )
}
