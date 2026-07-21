import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap } from 'lucide-react'
import type { Difficulty, GameScore, Stimulus, TrialResult } from '../types'
import {
  DIFFICULTY_CONFIGS, DELAY_MIN_MS, DELAY_MAX_MS, FEEDBACK_MS,
  FALSE_ALARM_PENALTY, STIM_COLORS, hitPoints, pickStimulus, getAvgMs,
} from '../types'

type Stage = 'waiting' | 'stimulus' | 'feedback'

interface Feedback {
  tone: 'success' | 'error' | 'neutral'
  title: string
  detail: string | null
}

interface Props {
  difficulty: Difficulty
  videoUrl: string | null
  paused: boolean
  score: GameScore
  onTrialResult: (result: TrialResult) => void
  onFinish: () => void
}

const DIFF_COLOR: Record<Difficulty, string> = { easy: '#34D399', medium: '#F59E0B', hard: '#F87171' }
const TONE_COLOR: Record<Feedback['tone'], string> = { success: '#34D399', error: '#F87171', neutral: 'rgba(255,255,255,0.45)' }

const LABEL_STYLE: React.CSSProperties = { fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }
const VALUE_STYLE: React.CSSProperties = { fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1 }
const DIVIDER_STYLE: React.CSSProperties = { width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }

function StimulusView({ stimulus }: { stimulus: Stimulus }) {
  if (stimulus.shape === 'triangle') {
    return (
      <svg width={150} height={150} viewBox="0 0 100 100" style={{ display: 'block', filter: `drop-shadow(0 0 28px ${stimulus.color}90)` }}>
        <polygon points="50,14 88,82 12,82" fill={stimulus.color} stroke={stimulus.color} strokeWidth={10} strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <div style={{
      width: '150px', height: '150px',
      background: stimulus.color,
      borderRadius: stimulus.shape === 'circle' ? '50%' : '24px',
      boxShadow: `0 0 48px ${stimulus.color}66, 0 0 110px ${stimulus.color}2E`,
    }} />
  )
}

export function PlayScreen({ difficulty, videoUrl, paused, score, onTrialResult, onFinish }: Props) {
  const cfg = DIFFICULTY_CONFIGS[difficulty]
  const [trial, setTrial] = useState(1)
  const [stage, setStage] = useState<Stage>('waiting')
  const [stimulus, setStimulus] = useState<Stimulus | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const stageRef = useRef<Stage>('waiting')
  const stimulusRef = useRef<Stimulus | null>(null)
  const trialRef = useRef(1)
  const pausedRef = useRef(paused)
  const shownAtRef = useRef(0)
  const resolvedTrialRef = useRef(0) // highest trial number whose result was already reported
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => { pausedRef.current = paused }, [paused])
  useEffect(() => { trialRef.current = trial }, [trial])

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const setStageSync = useCallback((s: Stage) => {
    stageRef.current = s
    setStage(s)
  }, [])

  const setStimulusSync = useCallback((s: Stimulus | null) => {
    stimulusRef.current = s
    setStimulus(s)
  }, [])

  const finishTrial = useCallback((result: TrialResult, fb: Feedback) => {
    clearTimer()
    resolvedTrialRef.current = trialRef.current
    setStageSync('feedback')
    setStimulusSync(null)
    setFeedback(fb)
    onTrialResult(result)
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null
      if (trialRef.current >= cfg.trials) onFinish()
      else setTrial(t => t + 1)
    }, FEEDBACK_MS)
  }, [cfg.trials, clearTimer, onFinish, onTrialResult, setStageSync, setStimulusSync])

  const beginTrial = useCallback(() => {
    clearTimer()
    setStageSync('waiting')
    setStimulusSync(null)
    setFeedback(null)
    const delay = DELAY_MIN_MS + Math.random() * (DELAY_MAX_MS - DELAY_MIN_MS)
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null
      const stim = pickStimulus(difficulty)
      setStimulusSync(stim)
      setStageSync('stimulus')
      shownAtRef.current = performance.now()
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null
        if (stim.isGo) {
          finishTrial(
            { outcome: 'miss', reactionMs: null, pointsEarned: 0 },
            { tone: 'error', title: 'Too slow!', detail: 'GO signal missed' },
          )
        } else {
          finishTrial(
            { outcome: 'correctReject', reactionMs: null, pointsEarned: 0 },
            { tone: 'neutral', title: 'Held ✓', detail: 'Correct — no tap' },
          )
        }
      }, cfg.windowMs)
    }, delay)
  }, [cfg.windowMs, clearTimer, difficulty, finishTrial, setStageSync, setStimulusSync])

  const handleTap = useCallback(() => {
    if (pausedRef.current) return
    if (stageRef.current === 'waiting') {
      if (timeoutRef.current === null) return // no trial in flight
      finishTrial(
        { outcome: 'falseAlarm', reactionMs: null, pointsEarned: 0 },
        { tone: 'error', title: 'Too early!', detail: `−${FALSE_ALARM_PENALTY} pts` },
      )
      return
    }
    if (stageRef.current === 'stimulus') {
      const stim = stimulusRef.current
      if (!stim) return
      if (stim.isGo) {
        const ms = Math.round(performance.now() - shownAtRef.current)
        const pts = hitPoints(cfg.windowMs, ms)
        finishTrial(
          { outcome: 'hit', reactionMs: ms, pointsEarned: pts },
          { tone: 'success', title: `+${pts}`, detail: `${ms} ms` },
        )
      } else {
        finishTrial(
          { outcome: 'falseAlarm', reactionMs: null, pointsEarned: 0 },
          { tone: 'error', title: 'Wrong!', detail: `−${FALSE_ALARM_PENALTY} pts` },
        )
      }
    }
    // taps during feedback are ignored
  }, [cfg.windowMs, finishTrial])

  // Trial driver: pause freezes (cancels timers), resume restarts the current trial fresh.
  // If the trial was already scored when pause hit (feedback stage), skip ahead instead of re-scoring.
  useEffect(() => {
    if (paused) {
      clearTimer()
      setStimulusSync(null)
      setFeedback(null)
      setStageSync('waiting')
      return
    }
    if (resolvedTrialRef.current >= trial) {
      if (trial >= cfg.trials) { onFinish(); return }
      setTrial(trial + 1)
      return
    }
    beginTrial()
    return clearTimer
  }, [paused, trial, cfg.trials, beginTrial, clearTimer, onFinish, setStageSync, setStimulusSync])

  // Space = tap
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return
      e.preventDefault()
      handleTap()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleTap])

  const avgMs = getAvgMs(score)

  return (
    <div
      onClick={handleTap}
      style={{ position: 'relative', width: '100vw', height: '100svh', overflow: 'hidden', background: '#09090F', cursor: 'pointer', userSelect: 'none' }}
    >
      {/* Video bg */}
      {videoUrl && (
        <>
          <video src={videoUrl} autoPlay muted loop playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', opacity: 0.32 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(9,9,15,0.68)' }} />
        </>
      )}

      {/* HUD */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(to bottom, rgba(9,9,15,0.9), transparent)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ minWidth: '72px' }}>
            <p style={LABEL_STYLE}>Trial</p>
            <p style={{ ...VALUE_STYLE, color: '#FAFAFA' }}>{trial} / {cfg.trials}</p>
            <div style={{ width: '72px', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', marginTop: '5px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(trial / cfg.trials) * 100}%`, background: '#FB923C', borderRadius: '99px', transition: 'width 300ms' }} />
            </div>
          </div>
          <div style={DIVIDER_STYLE} />
          <div>
            <p style={LABEL_STYLE}>Points</p>
            <p style={{ ...VALUE_STYLE, color: '#FB923C' }}>{score.points.toLocaleString()}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={14} style={{ color: score.currentStreak >= 2 ? '#FCD34D' : 'rgba(255,255,255,0.25)' }} />
            <div>
              <p style={LABEL_STYLE}>Streak</p>
              <p style={{ ...VALUE_STYLE, color: score.currentStreak >= 2 ? '#FCD34D' : '#FAFAFA' }}>{score.currentStreak}</p>
            </div>
          </div>
          <div style={DIVIDER_STYLE} />
          <div>
            <p style={LABEL_STYLE}>Avg ms</p>
            <p style={{ ...VALUE_STYLE, color: '#67E8F9' }}>{avgMs !== null ? avgMs : '—'}</p>
          </div>
          <div style={DIVIDER_STYLE} />
          <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'capitalize', padding: '4px 12px', borderRadius: '99px', color: DIFF_COLOR[difficulty], background: `${DIFF_COLOR[difficulty]}18`, border: `1px solid ${DIFF_COLOR[difficulty]}35` }}>
            {difficulty}
          </span>
        </div>
      </div>

      {/* Stimulus zone */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {stage === 'waiting' && (
          <span style={{ fontSize: '40px', fontWeight: 300, color: 'rgba(255,255,255,0.12)', fontFamily: 'var(--font-display)' }}>+</span>
        )}

        <AnimatePresence>
          {stage === 'stimulus' && stimulus && (
            <motion.div
              key={`stim-${trial}`}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0, transition: { duration: 0.1 } }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            >
              <StimulusView stimulus={stimulus} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {stage === 'feedback' && feedback && (
            <motion.div
              key={`fb-${trial}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={feedback.tone === 'error'
                ? { opacity: 1, scale: 1, x: [0, -10, 10, -6, 6, 0] }
                : { opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.35 }}
              style={{ position: 'absolute', textAlign: 'center' }}
            >
              <p style={{ fontSize: '36px', fontWeight: 900, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', lineHeight: 1, color: TONE_COLOR[feedback.tone], textShadow: `0 0 24px ${feedback.tone === 'success' ? 'rgba(52,211,153,0.4)' : feedback.tone === 'error' ? 'rgba(248,113,113,0.4)' : 'transparent'}` }}>
                {feedback.title}
              </p>
              {feedback.detail && (
                <p style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.4)' }}>{feedback.detail}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rule reminder */}
      <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 600, padding: '6px 14px', borderRadius: '99px', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)', whiteSpace: 'nowrap' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: STIM_COLORS.green, boxShadow: `0 0 8px ${STIM_COLORS.green}`, flexShrink: 0 }} />
          {cfg.rule}
        </span>
        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.18)' }}>Click anywhere or press Space</span>
      </div>
    </div>
  )
}
