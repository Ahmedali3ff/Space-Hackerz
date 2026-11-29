// src/features/mission-control/astro-session.ts
// Keeps the Astro-AI conversation while the panel is closed and reopened during a mission.
// It is an in-memory store, so it resets on a full page reload.
import { useSyncExternalStore } from 'react'
import type { AstroResponse } from '@ai/schemas/astro-response.schema'
import type { QuickResponse } from '@/ai/assistant/quick-actions'

export type SessionEntry =
  | { readonly kind: 'hint'; readonly response: AstroResponse }
  | { readonly kind: 'quick'; readonly response: QuickResponse }

let entries: readonly SessionEntry[] = []
const listeners = new Set<() => void>()

function emit(next: readonly SessionEntry[]): void {
  entries = next
  listeners.forEach((l) => l())
}

export function appendSessionEntry(entry: SessionEntry): void {
  emit([...entries, entry])
}

export function clearAstroSession(): void {
  emit([])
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
