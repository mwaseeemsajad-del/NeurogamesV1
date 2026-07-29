interface Props {
  src: string | null
  /**
   * Cover for the UI sitting on top of the footage.
   *  'edges' — footage plays clean through the middle, rim darkened where the
   *            HUD, score and buttons live. The default.
   *  'none'  — nothing at all; the screen draws its own protection.
   */
  scrim?: 'edges' | 'none'
}

/**
 * A player's own video, played at full strength.
 *
 * The footage is never faded. Earlier this was `opacity: 0.35` under a
 * `rgba(9,9,15,0.7)` sheet, which left about a tenth of the picture visible —
 * whatever someone uploaded came out as grey soup. Legibility is bought at the
 * rim instead, where the interface actually sits, so the middle of the frame
 * stays untouched.
 */
/**
 * Screens were written for a near-black background, so a lot of their text sits
 * at low opacity. With footage now playing at full strength underneath, that
 * text needs lifting — but dimming the video to achieve it is exactly what we
 * just removed. A shadow on every sibling of the backdrop does it instead:
 * `text-shadow` inherits, so one rule reaches the whole screen, and it only
 * exists on screens that actually have a video mounted.
 */
const LEGIBILITY = `
.ng-video-backdrop ~ * {
  text-shadow: 0 1px 2px rgba(6,6,12,0.92), 0 0 14px rgba(6,6,12,0.65);
}
`

export function VideoBackdrop({ src, scrim = 'edges' }: Props) {
  if (!src) return null

  return (
    <>
      <style>{LEGIBILITY}</style>
      <video
        src={src}
        className="ng-video-backdrop"
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center center',
        }}
      />
      {scrim === 'edges' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse at 50% 50%, rgba(9,9,15,0) 32%, rgba(9,9,15,0.28) 66%, rgba(9,9,15,0.62) 100%)',
          }}
        />
      )}
    </>
  )
}
