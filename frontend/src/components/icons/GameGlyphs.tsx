import type { ComponentType } from 'react'

/**
 * Monoline glyphs for the game library.
 *
 * Drawn rather than picked from an icon set: each one states what the exercise
 * actually does, so the library reads as a set of instruments rather than a
 * shelf of toys. The audience is adults training deliberately — athletes and
 * professionals — so the language is technical diagram, not illustration.
 *
 * House rules, kept identical across all ten:
 *   · 48×48 box, live area inset to 8 so nothing crowds the edge
 *   · 1.6 stroke, round caps and joins, no fills except the single accent
 *   · exactly one accent element — the thing the exercise is really testing
 *   · strokes inherit `currentColor`, so a card tints the whole glyph at once
 */

export interface GlyphProps {
  size?: number
  /** colour for the one highlighted element */
  accent?: string
  /** opacity of the monoline strokes */
  strokeOpacity?: number
}

const DEFAULT_ACCENT = '#FFFFFF'

function Frame({ size = 48, children }: { size?: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/** Ordered path through scattered nodes — hit them in sequence. */
export function SequencePathGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <polyline points="13,35 21,17 30,29 37,12" stroke="currentColor" strokeOpacity={strokeOpacity * 0.5} strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx="21" cy="17" r="3.4" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="30" cy="29" r="3.4" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="37" cy="12" r="3.4" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="13" cy="35" r="3.8" fill={accent} />
    </Frame>
  )
}

/** Rising steps — hold a lengthening span in order. */
export function AscendingSpanGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <line x1="9" y1="38" x2="39" y2="38" stroke="currentColor" strokeOpacity={strokeOpacity * 0.45} strokeWidth="1.6" />
      <line x1="14" y1="38" x2="14" y2="30" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="21" y1="38" x2="21" y2="24" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="28" y1="38" x2="28" y2="18" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="35" y1="38" x2="35" y2="12" stroke={accent} strokeWidth="1.6" />
      <circle cx="35" cy="12" r="2.6" fill={accent} />
    </Frame>
  )
}

/** Three chips held in order — the middle one is the one under test. */
export function OrderedChipsGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <rect x="9" y="16" width="9" height="16" rx="2.6" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <rect x="19.5" y="16" width="9" height="16" rx="2.6" fill={accent} />
      <rect x="30" y="16" width="9" height="16" rx="2.6" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="9" y1="37.5" x2="39" y2="37.5" stroke="currentColor" strokeOpacity={strokeOpacity * 0.35} strokeWidth="1.6" />
    </Frame>
  )
}

/** Sparse grid, part of it retained — recall under load. */
export function RecallGridGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  const cells = [14, 24, 34]
  const filled = new Set(['14-14', '24-24', '34-14'])
  return (
    <Frame size={size}>
      {cells.map(y =>
        cells.map(x => {
          const on = filled.has(`${x}-${y}`)
          return on
            ? <circle key={`${x}-${y}`} cx={x} cy={y} r="3.4" fill={accent} />
            : <circle key={`${x}-${y}`} cx={x} cy={y} r="3" stroke="currentColor" strokeOpacity={strokeOpacity * 0.7} strokeWidth="1.6" />
        }),
      )}
    </Frame>
  )
}

/** A plan you walk from memory — rooms, one of them the target. */
export function PalacePlanGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <rect x="9" y="10" width="30" height="28" rx="2.5" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="24" y1="10" x2="24" y2="26" stroke="currentColor" strokeOpacity={strokeOpacity * 0.6} strokeWidth="1.6" />
      <line x1="9" y1="26" x2="24" y2="26" stroke="currentColor" strokeOpacity={strokeOpacity * 0.6} strokeWidth="1.6" />
      <rect x="28" y="14" width="7" height="7" rx="1.6" fill={accent} />
    </Frame>
  )
}

/** A single spike on a flat trace — respond, then settle. */
export function ReactionPulseGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <polyline points="8,26 17,26 21,13 26,35 30,26 40,26" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="21" cy="13" r="3" fill={accent} />
    </Frame>
  )
}

/** Two conditions and what they share — deduction. */
export function LogicSetsGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      {/* the lens where both hold */}
      <path d="M24 15.4 A 9.5 9.5 0 0 1 24 32.6 A 9.5 9.5 0 0 1 24 15.4 Z" fill={accent} />
      <circle cx="19" cy="24" r="9.5" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="29" cy="24" r="9.5" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
    </Frame>
  )
}

/** Threads crossing into a lattice — build something from loose parts. */
export function WeaveLatticeGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <line x1="10" y1="26" x2="22" y2="14" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="16" y1="34" x2="34" y2="16" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="26" y1="38" x2="38" y2="26" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="10" y1="22" x2="22" y2="34" stroke="currentColor" strokeOpacity={strokeOpacity * 0.55} strokeWidth="1.6" />
      <line x1="14" y1="14" x2="34" y2="34" stroke="currentColor" strokeOpacity={strokeOpacity * 0.55} strokeWidth="1.6" />
      <line x1="26" y1="10" x2="38" y2="22" stroke="currentColor" strokeOpacity={strokeOpacity * 0.55} strokeWidth="1.6" />
      <circle cx="24" cy="24" r="3" fill={accent} />
    </Frame>
  )
}

/** Rings closing on a mark — hold attention on one point. */
export function FocusLockGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <circle cx="24" cy="24" r="13" stroke="currentColor" strokeOpacity={strokeOpacity * 0.45} strokeWidth="1.6" />
      <circle cx="24" cy="24" r="7" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="24" y1="7" x2="24" y2="12" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="24" y1="36" x2="24" y2="41" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="7" y1="24" x2="12" y2="24" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <line x1="36" y1="24" x2="41" y2="24" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <circle cx="24" cy="24" r="2.8" fill={accent} />
    </Frame>
  )
}

/** Forms rising toward a limit line — take them before they cross. */
export function RisingLimitGlyph({ size, accent = DEFAULT_ACCENT, strokeOpacity = 0.82 }: GlyphProps) {
  return (
    <Frame size={size}>
      <line x1="8" y1="15" x2="40" y2="15" stroke={accent} strokeWidth="1.6" strokeDasharray="4 3" />
      <path d="M16 30 a5.4 5.4 0 1 1 0.001 0 Z M16 35.4 v3.4" stroke="currentColor" strokeOpacity={strokeOpacity} strokeWidth="1.6" />
      <path d="M32 33 a5.4 5.4 0 1 1 0.001 0 Z M32 38.4 v2.6" stroke="currentColor" strokeOpacity={strokeOpacity * 0.55} strokeWidth="1.6" />
      <circle cx="24" cy="20" r="5.4" fill={accent} />
      <line x1="24" y1="25.4" x2="24" y2="29" stroke={accent} strokeWidth="1.6" />
    </Frame>
  )
}

/** id in the GAMES registry → glyph */
export const GAME_GLYPHS: Record<string, ComponentType<GlyphProps>> = {
  '1':  SequencePathGlyph,
  '1b': AscendingSpanGlyph,
  '1c': RecallGridGlyph,
  '1d': OrderedChipsGlyph,
  '1e': RisingLimitGlyph,
  '2':  PalacePlanGlyph,
  '3':  ReactionPulseGlyph,
  '4':  LogicSetsGlyph,
  '5':  WeaveLatticeGlyph,
  '6':  FocusLockGlyph,
}
