import { useCallback, useEffect, useRef, useState } from 'react'
import type { VoiceLang } from './types'
import { COLORS } from './types'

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

/** lowercase + strip diacritics so "púrpura" matches "purpura". */
function normalize(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

function buildWordMap(lang: VoiceLang): Map<string, string> {
  const key = lang.startsWith('es') ? 'es' : 'en'
  const map = new Map<string, string>()
  for (const color of COLORS) {
    for (const word of color.words[key]) map.set(word, color.id)
  }
  return map
}

interface Options {
  lang: VoiceLang
  /** fired once per recognized color word, in spoken order */
  onColor: (colorId: string) => void
}

/**
 * Continuous speech → color ids. Parses interim results for low latency;
 * tracks how many color words were already emitted for the current
 * recognition session so revisions never double-fire.
 */
export function useColorSpeech({ lang, onColor }: Options) {
  const [supported] = useState(() => getRecognitionCtor() !== null)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const shouldListenRef = useRef(false)
  const emittedRef = useRef(0)
  const onColorRef = useRef(onColor)
  onColorRef.current = onColor

  const stop = useCallback(() => {
    shouldListenRef.current = false
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setListening(false)
  }, [])

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor || shouldListenRef.current) return
    setError(null)
    setTranscript('')
    emittedRef.current = 0
    shouldListenRef.current = true

    const wordMap = buildWordMap(lang)
    const recognition = new Ctor()
    recognition.lang = lang
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (e) => {
      let full = ''
      for (let i = 0; i < e.results.length; i++) full += ` ${e.results[i][0].transcript}`
      setTranscript(full.trim())

      const words = normalize(full).match(/[a-zñ]+/g) ?? []
      const matched: string[] = []
      for (const w of words) {
        const id = wordMap.get(w)
        if (id) matched.push(id)
      }
      while (emittedRef.current < matched.length) {
        onColorRef.current(matched[emittedRef.current])
        emittedRef.current++
      }
    }

    recognition.onerror = (e) => {
      if (e.error === 'not-allowed') {
        setError('Microphone access denied')
        shouldListenRef.current = false
        setListening(false)
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        setError(e.error)
      }
    }

    // Chrome auto-stops after silence — restart while the user wants the mic on.
    recognition.onend = () => {
      if (shouldListenRef.current) {
        emittedRef.current = 0
        setTranscript('')
        try { recognition.start() } catch { setListening(false); shouldListenRef.current = false }
      } else {
        setListening(false)
      }
    }

    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }, [lang])

  useEffect(() => stop, [stop])

  return { supported, listening, transcript, error, start, stop }
}
