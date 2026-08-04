import { AnimatePresence, motion } from 'framer-motion'
import { Mic, MicOff } from 'lucide-react'

export interface VoiceEcho {
  id: number
  /** the words that were understood, e.g. ["red", "square"] */
  spoken: string[]
  /**
   * hit  — a mark was found and taken
   * miss — nothing in the air answered to that description
   */
  kind: 'hit' | 'miss'
}

const ECHO_STYLE: Record<VoiceEcho['kind'], { color: string; bg: string; border: string; suffix: string }> = {
  hit:  { color: '#34D399', bg: 'rgba(52,211,153,0.16)',  border: 'rgba(52,211,153,0.4)',  suffix: '' },
  miss: { color: '#F87171', bg: 'rgba(248,113,113,0.16)', border: 'rgba(248,113,113,0.45)', suffix: ' · not up there · −5' },
}

interface Props {
  listening: boolean
  transcript: string
  error: string | null
  /** the spoken language runs right to left */
  rtl?: boolean
  /** last few understood phrases, newest last */
  echoes: VoiceEcho[]
}

/**
 * What the microphone is hearing, shown live above the target bar.
 *
 * This is the whole answer to "why did nothing happen?" — a player who says
 * "blue hexagon" when no blue hexagon is on screen sees exactly that, rather
 * than silence. Mishearings are visible too, which matters because speech
 * recognition confuses "red" for "bread" often enough to be confusing without
 * feedback. Nothing here is scored; it only explains.
 */
export function VoiceTranscript({ listening, transcript, error, rtl, echoes }: Props) {
  const show = listening || !!error || transcript.length > 0 || echoes.length > 0

  return (
    <div
      style={{
        position: 'absolute', left: 0, right: 0, bottom: '162px', zIndex: 29,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
        padding: '0 16px', pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              maxWidth: 'min(620px, 92vw)',
              padding: '9px 16px 9px 12px',
              borderRadius: '99px',
              background: 'rgba(9,9,15,0.78)',
              border: `1px solid ${error ? 'rgba(248,113,113,0.45)' : listening ? 'rgba(52,211,153,0.35)' : 'rgba(255,255,255,0.12)'}`,
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              boxShadow: '0 6px 22px rgba(0,0,0,0.5)',
            }}
          >
            {error ? (
              <MicOff size={15} color="#F87171" style={{ flexShrink: 0 }} />
            ) : (
              <motion.span
                animate={listening ? { opacity: [1, 0.35, 1] } : { opacity: 0.5 }}
                transition={listening ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
                style={{ display: 'flex', flexShrink: 0 }}
              >
                <Mic size={15} color={listening ? '#34D399' : 'rgba(255,255,255,0.4)'} />
              </motion.span>
            )}

            <span
              style={{
                fontSize: '15px', fontWeight: 600, lineHeight: 1.3,
                color: error ? '#FCA5A5' : transcript ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.4)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                // A right-to-left language has to be laid out as written. For
                // left-to-right the direction is flipped on purpose: it is a
                // cheap way to keep the newest words in view as the line grows
                // past the pill, and there is nothing bidirectional to break.
                direction: rtl ? 'rtl' : 'rtl',
                unicodeBidi: rtl ? 'isolate' : 'normal',
                textAlign: rtl ? 'right' : 'left',
              }}
            >
              {/* the transcript is in the player's language; the prompt and the
                  error are English chrome, so they keep their own direction */}
              {transcript && !error
                ? transcript
                : <bdi dir="ltr">{error ?? 'Say a colour and a shape…'}</bdi>}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* what was understood, and whether it found anything */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center', minHeight: '26px' }}>
        <AnimatePresence>
          {echoes.map(e => {
            const s = ECHO_STYLE[e.kind]
            return (
              <motion.span
                key={e.id}
                initial={{ opacity: 0, scale: 0.85, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={{
                  fontSize: '12px', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'capitalize',
                  padding: '4px 11px', borderRadius: '7px',
                  color: s.color, background: s.bg, border: `1px solid ${s.border}`,
                  whiteSpace: 'nowrap',
                }}
              >
                {e.spoken.join(' ')}{s.suffix}
              </motion.span>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
