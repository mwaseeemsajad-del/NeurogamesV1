import type { ColorDef, Finish, ShapeDef } from '../types'
import { polygonPoints } from '../types'

interface Props {
  shape: ShapeDef
  color: ColorDef
  size: number
  finish?: Finish
  /** unique per instance — SVG gradients are referenced by id */
  gradientId: string
  /** flat outline in white, for legends where colour would be noise */
  outlineOnly?: boolean
}

/**
 * One figure, drawn once and reused by the arena, the target bar and the setup
 * legend, so a figure can never look like one thing in the instructions and
 * another in play.
 *
 * A figure is shape + colour + finish, and the finish is a full third of its
 * identity — a red matte triangle is a different object from a red shiny one.
 * So the three finishes have to be told apart at a glance, at speed, and small:
 *
 *   shiny        lit from within, bright specular, a halo around it
 *   matte        flat body, no halo, the specular barely there
 *   transparent  the body drops to a fraction and the outline carries the
 *                form. Kept clearly visible, not ghosted, or it would read as
 *                the fade-out that means "this one got away".
 */
export function ShapeGlyph({ shape, color, size, finish = 'shiny', gradientId, outlineOnly }: Props) {
  const w = size
  const h = shape.ratio === 1 ? size : size / shape.ratio
  const glass = finish === 'transparent'
  const lit = finish === 'shiny'

  const body = outlineOnly ? 'none' : `url(#${gradientId})`
  const stroke = outlineOnly
    ? 'rgba(255,255,255,0.75)'
    : glass ? color.light : 'rgba(255,255,255,0.26)'
  const strokeWidth = glass || outlineOnly ? 2.2 : 1.5
  const bodyOpacity = outlineOnly ? 1 : glass ? 0.26 : 1

  const inset = strokeWidth
  const iw = w - inset * 2
  const ih = h - inset * 2

  let form: React.ReactNode
  if (shape.kind === 'circle') {
    form = <circle cx={w / 2} cy={h / 2} r={Math.min(iw, ih) / 2} />
  } else if (shape.kind === 'oval') {
    form = <ellipse cx={w / 2} cy={h / 2} rx={iw / 2} ry={ih / 2} />
  } else if (shape.kind === 'rect') {
    form = <rect x={inset} y={inset} width={iw} height={ih} rx={Math.min(iw, ih) * 0.1} />
  } else {
    form = <polygon points={polygonPoints(shape.sides, iw)} transform={`translate(${inset} ${inset})`} strokeLinejoin="round" />
  }

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        display: 'block',
        overflow: 'visible',
        filter: outlineOnly
          ? undefined
          : lit
            ? `drop-shadow(0 4px 12px rgba(0,0,0,0.4)) drop-shadow(0 0 ${size * 0.32}px ${color.glow})`
            : 'drop-shadow(0 3px 8px rgba(0,0,0,0.55))',
      }}
    >
      {!outlineOnly && (
        <defs>
          <radialGradient id={gradientId} cx="33%" cy="27%" r="80%">
            <stop offset="0%" stopColor={lit ? color.light : color.hex} />
            <stop offset="46%" stopColor={color.hex} />
            <stop offset="100%" stopColor={color.dark} />
          </radialGradient>
        </defs>
      )}

      <g fill={body} fillOpacity={bodyOpacity} stroke={stroke} strokeWidth={strokeWidth}>
        {form}
      </g>

      {!outlineOnly && (
        <ellipse
          cx={w * 0.35}
          cy={h * 0.28}
          rx={Math.min(w, h) * 0.14}
          ry={Math.min(w, h) * 0.095}
          fill="#FFFFFF"
          opacity={lit ? 0.62 : glass ? 0.3 : 0.1}
          style={{ filter: `blur(${lit ? 2.4 : 3.4}px)` }}
        />
      )}
    </svg>
  )
}
