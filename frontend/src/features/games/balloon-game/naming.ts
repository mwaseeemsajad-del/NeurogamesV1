import type { ColorId, Finish, ShapeId, Target } from './types'
import { COLOR_BY_ID, FINISHES, SHAPE_BY_ID, targetLabel } from './types'
import type { BalloonLanguagePack, NamePart } from './voiceLanguages'
import { namesTerm, writtenTerm } from '../shared/voiceLanguage'

/**
 * The figures named in the player's own language.
 *
 * The words come from the same packs the recogniser matches against, so what
 * the bar asks for is by construction something the microphone will accept. A
 * language that has no word for a concept falls back to the English one rather
 * than to a guess — and `known` says which happened, so the screen can show it.
 */

export interface LocalisedName {
  /** what to print */
  text: string
  /** the game's English name, for a second line when they differ */
  english: string
  /** false when the pack has no word and the English one is standing in */
  known: boolean
}

function named(pack: BalloonLanguagePack, id: string, english: string): LocalisedName {
  return { text: writtenTerm(pack, id, english), english, known: namesTerm(pack, id) }
}

export function colorName(pack: BalloonLanguagePack, id: ColorId): LocalisedName {
  return named(pack, id, COLOR_BY_ID[id].label)
}

export function shapeName(pack: BalloonLanguagePack, id: ShapeId): LocalisedName {
  return named(pack, id, SHAPE_BY_ID[id].label)
}

export function finishName(pack: BalloonLanguagePack, id: Finish): LocalisedName {
  return named(pack, id, FINISHES.find(f => f.id === id)?.label ?? id)
}

/** Scripts written without spaces are joined without them too. */
function joiner(pack: BalloonLanguagePack): string {
  return pack.wordBreaks ? ' ' : ''
}

export interface LocalisedTarget {
  /** the three parts strung together in this language's order */
  text: string
  /** the English name, always in the game's own order */
  english: string
  /** true when `text` reads differently from `english` and both are worth showing */
  translated: boolean
  rtl: boolean
  /** any part the pack cannot name, so the screen can say so */
  missing: NamePart[]
}

export function localiseTarget(pack: BalloonLanguagePack, t: Target): LocalisedTarget {
  const part: Record<NamePart, LocalisedName> = {
    finish: finishName(pack, t.finish),
    color: colorName(pack, t.colorId),
    shape: shapeName(pack, t.shapeId),
  }
  const text = pack.order.map(p => part[p].text).join(joiner(pack))
  const english = targetLabel(t)
  return {
    text,
    english,
    translated: text.toLowerCase() !== english.toLowerCase(),
    rtl: pack.rtl === true,
    missing: pack.order.filter(p => !part[p].known),
  }
}
