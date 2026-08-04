import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { parseYouTube, youTubeEmbedSrc } from './videoSource'

interface Props {
  /** A `blob:`/file URL or a YouTube link — see `videoSource.ts`. */
  src: string
  className?: string
  /** Merged onto the element that fills the parent box. */
  style?: CSSProperties
}

const FILL: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' }

/**
 * Fills its (positioned) parent with a video, whichever kind it is.
 *
 * A file drops straight into `<video objectFit: cover>`. YouTube can only be
 * embedded through an iframe, which has no `object-fit` — the frame is always
 * 16:9 and letterboxes itself inside whatever box you give it. So the iframe is
 * sized to *cover* instead: measured from the parent and centred, spilling over
 * the short edge exactly the way `object-fit: cover` crops. The usual CSS-only
 * trick for this uses viewport units, which are wrong here because the same
 * component also renders into a 140px preview card.
 */
export function VideoFrame({ src, className, style }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const youtube = parseYouTube(src)
  const isYouTube = youtube !== null

  useEffect(() => {
    const el = boxRef.current
    if (!el || !isYouTube) return
    const observer = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect
      if (rect) setBox({ w: rect.width, h: rect.height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [isYouTube])

  if (!youtube) {
    return (
      <video
        src={src}
        className={className}
        autoPlay
        muted
        loop
        playsInline
        style={{ ...FILL, objectFit: 'cover', objectPosition: 'center center', ...style }}
      />
    )
  }

  const width = Math.max(box.w, (box.h * 16) / 9)
  const height = Math.max(box.h, (box.w * 9) / 16)

  return (
    <div ref={boxRef} className={className} style={{ ...FILL, overflow: 'hidden', ...style }}>
      <iframe
        src={youTubeEmbedSrc(youtube)}
        title="Background video"
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: `${width}px`,
          height: `${height}px`,
          border: 0,
          // The game owns every click; the embed must never swallow one.
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}
