import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Video, X, Upload, Play } from 'lucide-react'
import { animations } from '@/styles/animations'
import { VideoFrame } from './VideoFrame'
import { YouTubeLinkField } from './YouTubeLinkField'
import { parseYouTube } from './videoSource'

interface Props {
  /** The chosen source: a `blob:` URL from a file, or a YouTube link. */
  value: string | null
  onChange: (src: string | null) => void
  /** Tint shown while a file is dragged over the drop zone. */
  accent?: string
  /** Slightly shorter card, for setup screens that are already tall. */
  compact?: boolean
  label?: string
}

/**
 * The one place a player picks a background: drop a file, browse for one, or
 * paste a YouTube link. Every game's setup screen used to carry its own copy of
 * this card, which is why they all had to be touched to gain the link field —
 * they now share this instead.
 */
export function VideoSourcePicker({
  value,
  onChange,
  accent = '#7C3AED',
  compact = false,
  label = 'Background Video (optional)',
}: Props) {
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  /** Only URLs this card minted may be revoked — never one handed to a game. */
  const ownedBlob = useRef<string | null>(null)

  const isYouTube = value !== null && parseYouTube(value) !== null

  function replace(src: string | null, blob: string | null = null) {
    if (ownedBlob.current && ownedBlob.current !== src) URL.revokeObjectURL(ownedBlob.current)
    ownedBlob.current = blob
    onChange(src)
  }

  function handleFile(file: File) {
    if (!file.type.startsWith('video/')) return
    const url = URL.createObjectURL(file)
    replace(url, url)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const previewHeight = compact ? '120px' : '140px'
  const dropHeight = compact ? '80px' : '100px'

  return (
    <motion.div
      variants={animations.slideUp}
      style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}
    >
      <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Video size={13} color="rgba(255,255,255,0.35)" />
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>{label}</p>
        {value && (
          <button
            onClick={() => replace(null)}
            aria-label="Remove background video"
            style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center' }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {value ? (
        <div style={{ position: 'relative', height: previewHeight, overflow: 'hidden' }}>
          <VideoFrame src={value} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'rgba(0,0,0,0.3)' }}>
            {isYouTube && <Play size={12} color="#34D399" />}
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#34D399' }}>
              {isYouTube ? '✓ YouTube ready' : '✓ Video ready'}
            </span>
          </div>
        </div>
      ) : (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          style={{ height: dropHeight, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: compact ? '6px' : '8px', cursor: 'pointer', background: dragging ? `${accent}14` : 'transparent', transition: 'background 0.15s' }}
        >
          <Upload size={compact ? 16 : 18} color="rgba(255,255,255,0.2)" />
          <p style={{ fontSize: compact ? '11px' : '12px', color: 'rgba(255,255,255,0.25)' }}>Drop video or click to browse</p>
        </div>
      )}

      {/* YouTube link */}
      <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <YouTubeLinkField accent={accent} onAccept={link => replace(link)} />
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
      />
    </motion.div>
  )
}
