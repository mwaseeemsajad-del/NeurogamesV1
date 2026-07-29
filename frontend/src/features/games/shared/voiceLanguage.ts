/**
 * What a language needs to supply before a game can be played by voice.
 *
 * Nothing here is game-specific: a pack maps concept ids to the words people
 * actually say for them. A new language is a new object in a data file — no
 * type widening, no matcher change, no game change.
 */
export interface LanguagePack {
  /** BCP-47 tag handed to SpeechRecognition, e.g. "pt-BR" */
  code: string
  /** shown in the picker, in the language itself */
  label: string
  /**
   * false for scripts written without spaces between words — Chinese,
   * Japanese, Thai. Those are scanned for substrings instead of tokenised,
   * because splitting on letters would return one enormous token.
   */
  wordBreaks: boolean
  /**
   * Strip combining marks before matching. Right for Latin scripts, where
   * "triángulo" and "triangulo" are the same word. Wrong for Indic, Thai,
   * Arabic and Hebrew, where the marks carry the vowels and removing them
   * destroys the word.
   */
  stripMarks: boolean
  /** right-to-left, so the transcript has to be laid out accordingly */
  rtl?: boolean
  /** concept id → every spoken form that means it */
  terms: Record<string, string[]>
  /**
   * concept id → the word as it should be *written* on screen.
   *
   * Separate from `terms` because the two jobs differ: matching wants a plain,
   * mark-folded form so any spelling the recogniser returns lands on it, while
   * the player should read "círculo", not "circulo". Only entries that differ
   * from the first spoken form need to be here — see `writtenTerm`.
   */
  display?: Record<string, string>
}

/**
 * Letters that survive NFD because they are single code points, not a base
 * plus a combining mark. Folding them by hand is what lets a pack keep its
 * spoken forms in plain ASCII and still match what the microphone returns:
 * without this, Polish "koło" never matches the term "kolo", and Turkish
 * "kırmızı" never matches "kirmizi".
 */
const LATIN_FOLD: Record<string, string> = {
  ł: 'l', ŀ: 'l', ø: 'o', æ: 'ae', œ: 'oe', ß: 'ss',
  đ: 'd', ð: 'd', þ: 'th', ı: 'i', ħ: 'h',
}

/** lowercase, and fold combining marks only where that is safe */
export function normalizeFor(pack: LanguagePack, text: string): string {
  const lower = text.toLowerCase()
  if (!pack.stripMarks) return lower
  return lower
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[łŀøæœßđðþıħ]/g, ch => LATIN_FOLD[ch])
}

/** How the concept is written for the player. Falls back to the first spoken
 *  form, then to the game's own English label when the pack cannot name it. */
export function writtenTerm(pack: LanguagePack, id: string, fallback: string): string {
  return pack.display?.[id] ?? pack.terms[id]?.[0] ?? fallback
}

/** Whether this pack has any word at all for the concept. */
export function namesTerm(pack: LanguagePack, id: string): boolean {
  return (pack.terms[id]?.length ?? 0) > 0
}

export interface MatchedTerm {
  /** the concept, e.g. "red" or "hexagon" */
  value: string
  /** where it appeared, so spoken order is preserved */
  at: number
  /** the form that matched, for showing the player what was understood */
  word: string
}

/**
 * Every lexicon term found in a transcript, in the order it was spoken.
 *
 * Two strategies, chosen by the pack rather than by guesswork:
 *
 * Spaced scripts match runs of whole words, so "redder" never counts as "red"
 * and a stray syllable cannot trigger a mark. Runs, not single words, because
 * plenty of languages name a shape in more than one word — Malay "segi tiga",
 * Vietnamese "xanh dương" — and a single-token match would silently never fire
 * for them.
 *
 * Unspaced scripts scan for substrings, because there are no token boundaries
 * to match on.
 *
 * Both consume what they match and try the longest forms first, so 三角形 is
 * read as "triangle" rather than "three" plus something else, and "persegi
 * panjang" is a rectangle rather than a square followed by a stray word.
 */
export function matchTerms(pack: LanguagePack, transcript: string, valueToWords: Map<string, string[]>): MatchedTerm[] {
  const text = normalizeFor(pack, transcript)
  const found: MatchedTerm[] = []

  if (pack.wordBreaks) {
    const tokens: { text: string; at: number }[] = []
    const re = /[\p{Letter}\p{Mark}]+/gu
    let m: RegExpExecArray | null
    while ((m = re.exec(text)) !== null) tokens.push({ text: m[0], at: m.index })

    const forms: { value: string; words: string[] }[] = []
    for (const [value, words] of valueToWords) {
      for (const w of words) {
        const parts = normalizeFor(pack, w).split(/\s+/).filter(Boolean)
        if (parts.length) forms.push({ value, words: parts })
      }
    }
    forms.sort((a, b) => b.words.length - a.words.length)

    const taken: boolean[] = new Array(tokens.length).fill(false)
    for (const f of forms) {
      for (let i = 0; i + f.words.length <= tokens.length; i++) {
        let hit = true
        for (let k = 0; k < f.words.length; k++) {
          if (taken[i + k] || tokens[i + k].text !== f.words[k]) { hit = false; break }
        }
        if (!hit) continue
        for (let k = 0; k < f.words.length; k++) taken[i + k] = true
        found.push({ value: f.value, at: tokens[i].at, word: f.words.join(' ') })
      }
    }
    return found.sort((a, b) => a.at - b.at)
  }

  // no spaces: longest form wins, and consumed regions cannot match again
  const forms: { value: string; word: string }[] = []
  for (const [value, words] of valueToWords) {
    for (const w of words) forms.push({ value, word: normalizeFor(pack, w) })
  }
  forms.sort((a, b) => b.word.length - a.word.length)

  const taken: boolean[] = new Array(text.length).fill(false)
  for (const f of forms) {
    if (!f.word) continue
    let from = 0
    for (;;) {
      const idx = text.indexOf(f.word, from)
      if (idx === -1) break
      let free = true
      for (let i = idx; i < idx + f.word.length; i++) if (taken[i]) { free = false; break }
      if (free) {
        for (let i = idx; i < idx + f.word.length; i++) taken[i] = true
        found.push({ value: f.value, at: idx, word: f.word })
      }
      from = idx + f.word.length
    }
  }
  return found.sort((a, b) => a.at - b.at)
}
