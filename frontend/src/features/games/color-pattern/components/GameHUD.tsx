import { Pause, AlertCircle, Zap } from 'lucide-react'
import type { GameScore, Difficulty } from '../types'

interface HUDProps {
  timeLeft: number
  score: GameScore
  difficulty: Difficulty
  totalBalls: number
  onPause: () => void
}

const DIFF_COLOR = { easy: '#34D399', medium: '#F59E0B', hard: '#F87171' }

export function GameHUD({ timeLeft, score, difficulty, totalBalls, onPause }: HUDProps) {
  const pct = Math.max(0, timeLeft) / (difficulty === 'easy' ? 120 : difficulty === 'medium' ? 90 : 60)
  const timerColor = pct > 0.5 ? '#34D399' : pct > 0.25 ? '#F59E0B' : '#F87171'
  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(Math.max(0, timeLeft % 60)).padStart(2, '0')

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, zIndex: 40,
      padding: '12px 20px',
      display: 'flex', alignItems: 'center', gap: '16px',
      background: 'linear-gradient(to bottom, rgba(9,9,15,0.9), transparent)',
    }}>
      {/* Timer */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '80px' }}>
        <span style={{ fontSize: '26px', fontWeight: 900, fontFamily: 'var(--font-display)', color: timerColor, lineHeight: 1, letterSpacing: '-0.02em' }}>
          {mm}:{ss}
        </span>
        <div style={{ width: '72px', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', marginTop: '5px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${pct * 100}%`, background: timerColor, borderRadius: '99px', transition: 'width 1s linear, background 500ms' }} />
        </div>
      </div>

      <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />

      {/* Score */}
      <div>
        <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>Score</p>
        <p style={{ fontSize: '22px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#FAFAFA', lineHeight: 1 }}>
          {(score.correct * 10 + score.combo * 2).toLocaleString()}
        </p>
      </div>

      <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />

      {/* Lives (wrong clicks remaining) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <AlertCircle size={14} style={{ color: '#F87171' }} />
        <div>
          <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>Errors</p>
          <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: score.incorrect >= 2 ? '#F87171' : score.incorrect === 1 ? '#F59E0B' : '#34D399', lineHeight: 1 }}>
            {score.incorrect} / 3
          </p>
        </div>
      </div>

      <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />

      {/* Combo */}
      {score.combo > 1 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={14} style={{ color: '#FCD34D' }} />
            <div>
              <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>Combo</p>
              <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#FCD34D', lineHeight: 1 }}>×{score.combo}</p>
            </div>
          </div>
          <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />
        </>
      )}

      {/* XP */}
      <div>
        <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>XP</p>
        <p style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#F59E0B', lineHeight: 1 }}>+{score.xpEarned}</p>
      </div>

      <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.1)' }} />

      {/* Progress */}
      <div>
        <p style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.35)', marginBottom: '2px' }}>Progress</p>
        <p style={{ fontSize: '14px', fontWeight: 700, color: DIFF_COLOR[difficulty] }}>
          {score.correct} / {totalBalls}
        </p>
      </div>

      {/* Difficulty */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{
          fontSize: '11px', fontWeight: 700, textTransform: 'capitalize',
          padding: '4px 12px', borderRadius: '99px',
          color: DIFF_COLOR[difficulty],
          background: `${DIFF_COLOR[difficulty]}18`,
          border: `1px solid ${DIFF_COLOR[difficulty]}35`,
        }}>
          {difficulty}
        </span>

        {/* Pause */}
        <button
          onClick={onPause}
          style={{
            width: '36px', height: '36px', borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
          }}
        >
          <Pause size={16} />
        </button>
      </div>
    </div>
  )
}
