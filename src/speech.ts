import { useEffect, useRef, useState } from 'react'
import type { Lang } from './content'

/** The parts of the Web Speech API used here. TypeScript does not ship these types. */
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  abort(): void
  onaudiostart: (() => void) | null
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

const browser = window as unknown as Record<string, (new () => Recognition) | undefined>
const SpeechRecognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition

export const speechSupported = Boolean(SpeechRecognition)

export type SpeechError = 'permission' | 'microphone' | 'network' | 'language' | 'other'

const errorKinds: Record<string, SpeechError> = {
  'not-allowed': 'permission',
  'service-not-allowed': 'permission',
  'audio-capture': 'microphone',
  network: 'network',
  'language-not-supported': 'language',
}

/**
 * Turns speech into text. `onText` receives each finished phrase; `interim` is
 * the phrase still being spoken.
 */
export function useSpeech(lang: Lang, onText: (text: string) => void) {
  const [status, setStatus] = useState<'off' | 'starting' | 'listening'>('off')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<SpeechError | null>(null)
  const active = useRef<Recognition | null>(null)
  const wanted = useRef(false)
  const deliver = useRef(onText)
  useEffect(() => {
    deliver.current = onText
  })

  useEffect(
    () => () => {
      wanted.current = false
      const recognition = active.current
      active.current = null
      recognition?.abort()
    },
    [],
  )

  function start() {
    if (!SpeechRecognition || active.current) return
    const recognition = new SpeechRecognition()
    active.current = recognition
    wanted.current = true
    setError(null)
    setStatus('starting')

    recognition.lang = lang === 'vi' ? 'vi-VN' : 'en-US'
    recognition.interimResults = true
    // Chrome on Android repeats earlier phrases in continuous mode. There we
    // take one phrase at a time and rely on the restart in onend.
    recognition.continuous = !/Android/i.test(navigator.userAgent)

    recognition.onaudiostart = () => active.current === recognition && setStatus('listening')

    recognition.onresult = (event) => {
      if (active.current !== recognition) return
      let finished = ''
      let pending = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) finished += ` ${result[0].transcript}`
        else pending += result[0].transcript
      }
      if (finished.trim()) deliver.current(finished.trim())
      setInterim(pending.trim())
    }

    recognition.onerror = ({ error: code }) => {
      // Silence is normal while someone thinks: onend starts listening again.
      if (active.current !== recognition || code === 'no-speech') return
      wanted.current = false
      if (code !== 'aborted') setError(errorKinds[code] ?? 'other')
    }

    recognition.onend = () => {
      if (active.current !== recognition) return
      setInterim('')
      if (wanted.current) {
        // Browsers stop on their own after a pause. Keep going until told otherwise.
        try {
          recognition.start()
          return
        } catch {
          setError('other')
        }
      }
      active.current = null
      setStatus('off')
    }

    try {
      recognition.start()
    } catch {
      active.current = null
      setStatus('off')
      setError('other')
    }
  }

  /** Stops listening; the last phrase still arrives through `onText`. */
  function stop() {
    wanted.current = false
    active.current?.stop()
  }

  return { status, interim, error, start, stop }
}
