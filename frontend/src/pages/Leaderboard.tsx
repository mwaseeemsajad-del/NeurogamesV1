import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Trophy, Globe, Medal, Play } from 'lucide-react'
import { animations } from '@/styles/animations'
import { useAppStore } from '@/store/useAppStore'
import { computeStats } from '@/services/statsEngine'
import { getGameBreakdown } from '@/services/gameStorage'

export default function Leaderboard() {
  const navigate = useNavigate()
  const user = useAppStore(s => s.user)
  const sessionsVersion = useAppStore(s => s.sessionsVersion)
  const stats = useMemo(() => computeStats(), [sessionsVersion])
  const breakdown = useMemo(() => getGameBreakdown(), [sessionsVersion])

  return (
    <motion.div
      variants={animations.staggerContainer}
      initial="initial"
      animate="animate"
      style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1000px', paddingBottom: '32px' }}
    >
      <motion.div variants={animations.slideUp}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>Leaderboard</h1>
        <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>Your personal records — stored on this device</p>
      </motion.div>

      {/* Online notice — honest, no fake competitors */}
      <motion.div variants={animations.slideUp}
        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', borderRadius: '14px', background: 'rgba(103,232,249,0.05)', border: '1px solid rgba(103,232,249,0.15)' }}>
        <Globe size={16} color="#67E8F9" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
          Global and friend leaderboards need an online account and will unlock when backend support ships.
          Until then this page tracks your own records.
        </p>
      </motion.div>

      {/* Your card */}
      <motion.div variants={animations.slideUp}
        style={{ display: 'flex', alignItems: 'center', gap: '18px', padding: '22px 24px', borderRadius: '18px', background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(167,139,250,0.05))', border: '1px solid rgba(124,58,237,0.3)' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', background: 'linear-gradient(135deg, #7C3AED, #A78BFA)', flexShrink: 0 }}>
          {user?.avatarEmoji ?? '👤'}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '16px', fontWeight: 800, color: '#FAFAFA', fontFamily: 'var(--font-display)' }}>{user?.username ?? 'Player'}</p>
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>Level {stats.level} · {stats.totalXp.toLocaleString()} XP · {stats.gamesPlayed} games</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '12px', background: 'rgba(252,211,77,0.1)', border: '1px solid rgba(252,211,77,0.25)' }}>
          <Trophy size={15} color="#FCD34D" />
          <span style={{ fontSize: '13px', fontWeight: 800, color: '#FCD34D' }}>#1 on this device</span>
        </div>
      </motion.div>

      {/* Per-game personal bests */}
      <motion.div variants={animations.slideUp} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.3)' }}>
          Personal Bests
        </h2>

        {breakdown.length === 0 ? (
          <div style={{ padding: '48px 24px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', textAlign: 'center' }}>
            <span style={{ fontSize: '36px' }}>🏆</span>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', maxWidth: '300px', lineHeight: 1.6 }}>
              No records yet. Play any game and your best scores will show up here.
            </p>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/games')}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 24px', borderRadius: '11px', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #6D28D9, #7C3AED)', boxShadow: '0 0 18px rgba(124,58,237,0.3)', border: 'none', cursor: 'pointer' }}>
              <Play size={14} /> Play a Game
            </motion.button>
          </div>
        ) : (
          breakdown
            .slice()
            .sort((a, b) => b.bestScore - a.bestScore)
            .map((g, i) => {
              const medal = i === 0 ? '#FCD34D' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'rgba(255,255,255,0.25)'
              return (
                <motion.div
                  key={g.gameId}
                  variants={animations.staggerItem}
                  style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 18px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  <div style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${medal}18`, border: `1px solid ${medal}30`, flexShrink: 0 }}>
                    <Medal size={15} color={medal} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: 700, color: '#FAFAFA' }}>{g.gameName}</p>
                    <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginTop: '2px' }}>
                      {g.plays} play{g.plays !== 1 ? 's' : ''} · {g.avgAccuracy}% avg accuracy
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '16px', fontWeight: 900, fontFamily: 'var(--font-display)', color: '#A78BFA' }}>{g.bestScore.toLocaleString()}</p>
                    <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)' }}>best score</p>
                  </div>
                </motion.div>
              )
            })
        )}
      </motion.div>
    </motion.div>
  )
}
