import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { parseYouTube } from './videoSource'

interface Props {
  /** Called with the pasted link once it is confirmed to be a YouTube video. */
  onAccept: (link: string) => void
  accent?: string
  /** Hidden while an error is showing, which takes the same line. */
  hint?: string
}

/**
 * A link box that only ever hands back a real YouTube video URL. Every setup
 * screen mounts one next to its uploader, so a background can come from a
 * player's own file or from YouTube without the screens caring which.
 */
export function YouTubeLinkField({
  onAccept,
  accent = '#7C3AED',
  hint = 'Plays muted and on loop. Videos the owner blocks from embedding will not play.',
}: Props) {
  const [link, setLink] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)

  const filled = link.trim().length > 0

  function apply() {
    const trimmed = link.trim()
    if (!trimmed) return
    if (!parseYouTube(trimmed)) {
      setError('That is not a YouTube video link.')
      return
    }
    setError(null)
    setLink('')
    onAccept(trimmed)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '0 10px',
            height: '36px',
            borderRadius: '10px',
            background: 'rgba(255,255,255,0.03)',
            border: `1px solid ${error ? 'rgba(248,113,113,0.45)' : focused ? `${accent}66` : 'rgba(255,255,255,0.09)'}`,
            transition: 'border-color 0.15s',
          }}
        >
          <Link2 size={13} color="rgba(255,255,255,0.3)" />
          <input
            value={link}
            onChange={e => { setLink(e.target.value); setError(null) }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply() } }}
            placeholder="Or paste a YouTube link"
            aria-label="YouTube video link"
            aria-invalid={error !== null}
            spellCheck={false}
            autoComplete="off"
            style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', outline: 'none', color: '#FAFAFA', fontSize: '12px' }}
          />
        </div>
        <button
          onClick={apply}
          disabled={!filled}
          style={{
            height: '36px',
            padding: '0 16px',
            borderRadius: '10px',
            border: `1px solid ${filled ? `${accent}55` : 'rgba(255,255,255,0.07)'}`,
            background: filled ? `${accent}1f` : 'transparent',
            color: filled ? '#FAFAFA' : 'rgba(255,255,255,0.25)',
            fontSize: '12px',
            fontWeight: 700,
            cursor: filled ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s, border-color 0.15s',
          }}
        >
          Use
        </button>
      </div>
      <p
        role={error ? 'alert' : undefined}
        style={{ fontSize: '10px', lineHeight: 1.5, color: error ? '#F87171' : 'rgba(255,255,255,0.22)' }}
      >
        {error ?? hint}
      </p>
    </div>
  )
}
