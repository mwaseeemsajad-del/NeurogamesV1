/**
 * A background can come from two places: a file the player picked (which lives
 * behind a `blob:` URL) or a YouTube link they pasted. Both travel through the
 * app as a single `videoUrl: string | null`, so nothing downstream had to grow
 * a second field — whoever renders the source asks these helpers what it is.
 */

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
  'www.youtu.be',
])

/** YouTube ids are always eleven characters of URL-safe base64. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export interface YouTubeSource {
  id: string
  /** Seconds into the video to begin at, from `?t=` or `?start=`. */
  start: number
}

/** `90`, `1m30s`, `2h3m4s` — the forms YouTube itself accepts in `?t=`. */
function parseSeconds(raw: string | null): number {
  if (!raw) return 0
  if (/^\d+$/.test(raw)) return Number(raw)
  const m = raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i)
  if (!m || !m[0]) return 0
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0)
}

/**
 * Returns the video behind a YouTube link, or `null` for anything else — a
 * blob URL, a direct `.mp4`, a half-typed string. Callers use `null` to mean
 * "render this as a plain video file".
 */
export function parseYouTube(raw: string): YouTubeSource | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  let url: URL
  try {
    // People paste `youtube.com/watch?v=…` as often as the full thing.
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  if (!YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) return null

  const segments = url.pathname.split('/').filter(Boolean)
  const start = parseSeconds(url.searchParams.get('t') ?? url.searchParams.get('start'))

  const candidate =
    url.hostname.toLowerCase().endsWith('youtu.be')
      ? segments[0]
      : segments[0] === 'watch'
        ? url.searchParams.get('v')
        : ['embed', 'shorts', 'live', 'v'].includes(segments[0] ?? '')
          ? segments[1]
          : null

  return candidate && VIDEO_ID.test(candidate) ? { id: candidate, start } : null
}

/** True when the stored source is a YouTube link rather than a file. */
export function isYouTubeSource(src: string): boolean {
  return parseYouTube(src) !== null
}

/**
 * The embed URL for a backdrop: muted (autoplay is only allowed muted), no
 * chrome, no keyboard, and looping — which YouTube only honours when the video
 * is also given as a single-item playlist.
 */
export function youTubeEmbedSrc({ id, start }: YouTubeSource): string {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    controls: '0',
    loop: '1',
    playlist: id,
    playsinline: '1',
    modestbranding: '1',
    rel: '0',
    fs: '0',
    disablekb: '1',
    iv_load_policy: '3',
  })
  if (start > 0) params.set('start', String(start))
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`
}
