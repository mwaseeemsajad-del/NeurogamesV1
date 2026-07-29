import { useCallback, useEffect, useRef, useState } from 'react'
import type { LanguagePack } from './voiceLanguage'
import { matchTerms } from './voiceLanguage'

/* Minimal Web Speech API surface — not in lib.dom for all targets. */
interface SpeechAlternativeLike { transcript: string }
interface SpeechResultLike { isFinal: boolean; 0: SpeechAlternativeLike }
interface SpeechResultListLike { length: number; [index: number]: SpeechResultLike }
interface SpeechEventLike { results: SpeechResultListLike }
interface SpeechErrorEventLike { error: string }
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: SpeechEventLike) => void) | null
  onend: (() => void) | null
  onerror: ((e: SpeechErrorEventLike) => void) | null
  start: () => void
  stop: () => void
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export interface VoicePhrase {
  /** slot name → recognised concept */
  slots: Record<string, string>
  /** the forms that produced it, for showing the player what was understood */
  spoken: string[]
}

interface Options {
  pack: LanguagePack
  /** concept id → which slot it fills, e.g. { red: 'color', circle: 'shape' } */
  slotOf: Record<string, string>
  /** every one of these must be filled before a phrase fires */
  requiredSlots: string[]
  onPhrase: (phrase: VoicePhrase) => void
  enabled: boolean
}

/**
 * Continuous speech → command phrases, driven entirely by a language pack.
 *
 * Word order does not matter: concepts accumulate into slots and the phrase
 * fires the moment every required slot is filled, then collection restarts. So
 * "red square" and "square red" both work, "hello red its square" works with the
 * filler dropped, and "red circle blue square" yields two phrases.
 *
 * Which language is being spoken changes only the pack — how a transcript is
 * split into concepts is the pack's business, so a script without spaces or one
 * written right to left needs nothing special here.
 *
 * Interim results are parsed for low latency. Emissions are counted per
 * recognition session so Chrome's running revisions never double-fire a phrase.
 */
export function useVoiceCommands({ pack, slotOf, requiredSlots, onPhrase, enabled }: Options) {
  const [supported] = useState(() => getRecognitionCtor() !== null)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const shouldListenRef = useRef(false)
  const emittedRef = useRef(0)
  const onPhraseRef = useRef(onPhrase)
  onPhraseRef.current = onPhrase
  const packRef = useRef(pack)
  packRef.current = pack
  const slotOfRef = useRef(slotOf)
  slotOfRef.current = slotOf
  const requiredRef = useRef(requiredSlots)
  requiredRef.current = requiredSlots

  const stop = useCallback(() => {
    shouldListenRef.current = false
    try { recognitionRef.current?.stop() } catch { /* already stopped */ }
    recognitionRef.current = null
    setListening(false)
    setTranscript('')
  }, [])

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor || shouldListenRef.current) return
    setError(null)
    setTranscript('')
    emittedRef.current = 0
    shouldListenRef.current = true

    const recognition = new Ctor()
    recognition.lang = packRef.current.code
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = e => {
      let full = ''
      for (let i = 0; i < e.results.length; i++) full += ` ${e.results[i][0].transcript}`
      setTranscript(full.trim())

      // Re-parse the whole session every time: Chrome revises earlier words as
      // it hears more, so only a full re-read stays consistent.
      const activePack = packRef.current
      const valueToWords = new Map(Object.entries(activePack.terms))
      const hits = matchTerms(activePack, full, valueToWords)

      const phrases: VoicePhrase[] = []
      let slots: Record<string, string> = {}
      let spoken: string[] = []

      for (const hit of hits) {
        const slot = slotOfRef.current[hit.value]
        if (!slot) continue
        slots[slot] = hit.value
        spoken.push(hit.word)
        if (requiredRef.current.every(s => slots[s] !== undefined)) {
          phrases.push({ slots, spoken })
          slots = {}
          spoken = []
        }
      }

      while (emittedRef.current < phrases.length) {
        onPhraseRef.current(phrases[emittedRef.current])
        emittedRef.current++
      }
    }

    recognition.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setError('Microphone blocked — allow access to use voice')
        shouldListenRef.current = false
        setListening(false)
      } else if (e.error === 'language-not-supported') {
        setError('This language is not available for speech recognition here')
        shouldListenRef.current = false
        setListening(false)
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        setError(e.error)
      }
    }

    // Chrome auto-stops after silence — restart while the mic is still wanted.
    recognition.onend = () => {
      if (shouldListenRef.current) {
        emittedRef.current = 0
        setTranscript('')
        try { recognition.start() } catch { shouldListenRef.current = false; setListening(false) }
      } else {
        setListening(false)
      }
    }

    recognitionRef.current = recognition
    try { recognition.start(); setListening(true) } catch { shouldListenRef.current = false }
  }, [])

  useEffect(() => {
    if (enabled) start()
    else stop()
    return stop
  }, [enabled, start, stop, pack.code])

  return { supported, listening, transcript, error }
}
