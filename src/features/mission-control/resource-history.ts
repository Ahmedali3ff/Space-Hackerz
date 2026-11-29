// src/features/mission-control/resource-history.ts
// Records each resource level once per mission day, so forecasts use real history.
// In memory only; it resets when a new mission starts (the day counter goes back).
import { useEffect, useSyncExternalStore } from 'react'
import type { SimulationContext } from '@/ai/simulation-context'
import { parseHistory } from '@/ai/forecast/resource-forecast'
import type { HistoryPoint } from '@/ai/forecast/resource-forecast'

export type ResourceKey = 'oxygen' | 'water' | 'food' | 'energy'

export type ResourceHistory = Readonly<Record<ResourceKey, readonly HistoryPoint[]>>

const EMPTY: ResourceHistory = { oxygen: [], water: [], food: [], energy: [] }

export const HISTORY_STORAGE_KEY = 'astra.history.v1'

function load(): ResourceHistory {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY)
    if (raw === null) return EMPTY
    const data = JSON.parse(raw) as { version?: unknown; history?: unknown }
    if (data.version !== 1) return EMPTY
    const parsed = parseHistory(data.history)
    return { oxygen: parsed.oxygen ?? [], water: parsed.water ?? [], food: parsed.food ?? [], energy: parsed.energy ?? [] }
  } catch {
    return EMPTY
  }
}

let history: ResourceHistory = load()
const listeners = new Set<() => void>()

function emit(next: ResourceHistory): void {
  history = next
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({ version: 1, history: next }))
  } catch {
    // Storage blocked or full: the history still works for this visit.
  }
  listeners.forEach((l) => l())
}

/** Adds today's levels. Does nothing if this day is already recorded. */
export function recordDay(ctx: SimulationContext): void {
  const day = ctx.missionDay
  const last = history.oxygen[history.oxygen.length - 1]?.day
  if (last !== undefined && day < last) {
    // The day counter went back: a new mission started.
    emit(EMPTY)
  }
  if (history.oxygen.some((p) => p.day === day)) return
  const levels: Record<ResourceKey, number> = {
    oxygen: ctx.resourceLevels.oxygenPercent,
    water: ctx.resourceLevels.waterPercent,
    food: ctx.resourceLevels.foodPercent,
    energy: ctx.resourceLevels.energyPercent,
  }
  const next = {} as Record<ResourceKey, readonly HistoryPoint[]>
  for (const key of Object.keys(levels) as ResourceKey[]) {
    next[key] = [...history[key], { day, percent: levels[key] }]
  }
  emit(next)
}

export function clearResourceHistory(): void {
  emit(EMPTY)
}

export function useResourceHistory(): ResourceHistory {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => history,
    () => history,
  )
}

/** Call once with the live context (for example in the gameplay screen). Records each new day. */
export function useRecordResourceHistory(ctx: SimulationContext | null): void {
  useEffect(() => {
    if (ctx !== null) recordDay(ctx)
  }, [ctx])
}
