import type { Balloon, ColorId, Finish, ShapeId } from './types'
import { COLORS, FINISHES, SHAPES } from './types'
import type { BalloonLanguagePack } from './voiceLanguages'
import { LANGUAGE_PACKS, PACK_BY_CODE } from './voiceLanguages'

export { LANGUAGE_PACKS, PACK_BY_CODE, packCoverage, sayableShapes } from './voiceLanguages'
export type { BalloonLanguagePack, NamePart } from './voiceLanguages'

export const DEFAULT_VOICE_LANG = 'en-US'

export function packFor(code: string): BalloonLanguagePack {
  return PACK_BY_CODE.get(code) ?? LANGUAGE_PACKS[0]
}

/**
 * Which slot each concept fills. Built from the game's own definitions, so a
 * new colour or shape needs no second list here — only its words in each pack.
 */
export const SLOT_OF: Record<string, string> = {
  ...Object.fromEntries(COLORS.map(c => [c.id, 'color'])),
  ...Object.fromEntries(SHAPES.map(s => [s.id, 'shape'])),
  ...Object.fromEntries(FINISHES.map(f => [f.id, 'finish'])),
}

/** colour and shape are the minimum that identifies a mark */
export const REQUIRED_SLOTS = ['color', 'shape']

export interface SpokenMark {
  colorId: ColorId
  shapeId: ShapeId
  /** only set when the player actually said it */
  finish?: Finish
}

export function readPhrase(slots: Record<string, string>): SpokenMark | null {
  const colorId = slots.color as ColorId | undefined
  const shapeId = slots.shape as ShapeId | undefined
  if (!colorId || !shapeId) return null
  return {
    colorId,
    shapeId,
    finish: (slots.finish as Finish | undefined) ?? undefined,
  }
}

/**
 * Which mark a spoken phrase means.
 *
 * Only the attributes the player actually said are filtered on — say "red
 * square" and any red square qualifies, say "shining red square" and only the
 * shining ones do. Among the candidates the one nearest the deadline wins,
 * because that is the one about to be lost.
 *
 * Deliberately does no scoring: it returns an id, and the normal tap path
 * decides what that tap is worth. Voice picks the target, nothing more.
 */
export function pickSpokenMark(marks: Balloon[], spoken: SpokenMark): number | null {
  let best: Balloon | null = null
  for (const m of marks) {
    if (m.popped || m.state !== 'rising') continue
    if (m.colorId !== spoken.colorId) continue
    if (m.shapeId !== spoken.shapeId) continue
    if (spoken.finish && m.finish !== spoken.finish) continue
    // marks rise, so a smaller y is closer to the deadline
    if (!best || m.y < best.y) best = m
  }
  return best ? best.id : null
}
