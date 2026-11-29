// src/features/mission-control/astro-session.ts
// Keeps the Astro-AI conversation while the panel is closed, reopened, or the page is reloaded.
// Each entry records the mission day it was written on. A conversation from an earlier mission is dropped.
import { useSyncExternalStore } from 'react'
import type { AstroResponse } from '@ai/schemas/astro-response.schema'
import type { QuickResponse } from '@/ai/assistant/quick-actions'

export type SessionEntry =
  | { readonly kind: 'hint'; readonly day: number; readonly response: AstroResponse }
  | { readonly kind: 'quick'; readonly day: number; readonly response: QuickResponse }

export const SESSION_STORAGE_KEY = 'astra.session.v1'

/** Validates a stored conversation. Anything malformed is dropped, so a bad save never breaks the panel. */
export function parseSession(raw: unknown): SessionEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((e): e is SessionEntry => {
    if (typeof e !== 'object' || e === null) return false
    const entry = e as Partial<SessionEntry>
    if (typeof entry.day !== 'number' || !Number.isFinite(entry.day)) return false
    if (entry.kind === 'hint') return typeof entry.response === 'object' && entry.response !== null
    if (entry.kind === 'quick') {
      const r = entry.response as Partial<QuickResponse> | undefined
      return typeof r === 'object' && r !== null && typeof r.title === 'string' && Array.isArray(r.lines)
    }
    return false
  })
}

function load(): SessionEntry[] {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)
    return raw === null ? [] : parseSession(JSON.parse(raw))
  } catch {
    return []
  }
}

let entries: readonly SessionEntry[] = load()
const listeners = new Set<() => void>()

function emit(next: readonly SessionEntry[]): void {
  entries = next
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage blocked or full: the conversation still works for this visit.
  }
  listeners.forEach((l) => l())
}

export function appendSessionEntry(entry: SessionEntry): void {
  emit([...entries, entry])
}

export function clearAstroSession(): void {
  emit([])
}

/** Drops the conversation if it was written on a later day than the current one (a new mission started). */
export function dropStaleSession(currentDay: number): void {
  if (entries.some((e) => e.day > currentDay)) clearAstroSession()
}

export function useAstroSession(): readonly SessionEntry[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => entries,
    () => entries,
  )
}
