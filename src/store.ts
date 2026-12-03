import { useSyncExternalStore } from 'react'

/**
 * All saved data goes through this file. When a backend arrives, replace the
 * localStorage calls in here and the pages stay the same.
 */
const PREFIX = 'java-lineage:'

export function readText(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null // storage blocked, e.g. by privacy settings
  }
}

export function writeText(key: string, value: string) {
  try {
    localStorage.setItem(PREFIX + key, value)
  } catch {
    // Storage is full or blocked: keep working from memory for this visit.
  }
}

function createStore<T>(key: string, initial: T, isValid: (value: unknown) => boolean) {
  const parse = (raw: string | null): T => {
    if (!raw) return initial
    try {
      const value: unknown = JSON.parse(raw)
      return isValid(value) ? (value as T) : initial
    } catch {
      return initial
    }
  }

  let current = parse(readText(key))
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())

  // Keep other open tabs in sync.
  window.addEventListener('storage', (event) => {
    if (event.key === PREFIX + key) {
      current = parse(event.newValue)
      notify()
    }
  })

  return {
    set(update: (previous: T) => T) {
      current = update(current)
      writeText(key, JSON.stringify(current))
      notify()
    },
    use: () =>
      useSyncExternalStore(
        (listener) => {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        () => current,
      ),
  }
}

export interface InterviewRecord {
  at: number
  /** 0 to 10, one decimal. */
  score: number
  questions: number
}

const learnedStore = createStore<string[]>('learned', [], Array.isArray)
const historyStore = createStore<InterviewRecord[]>('interviews', [], Array.isArray)

export const useLearned = learnedStore.use
export const toggleLearned = (id: string) =>
  learnedStore.set((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))

export const useHistory = historyStore.use
export const addInterview = (record: InterviewRecord) =>
  historyStore.set((records) => [record, ...records].slice(0, 20))
