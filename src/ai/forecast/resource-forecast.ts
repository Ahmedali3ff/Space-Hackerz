// src/ai/forecast/resource-forecast.ts
// Resource forecast from the recorded daily history. Pure logic, no model, no React.
// A forecast needs a real downward trend across recorded days; without one, nothing is predicted.

export interface HistoryPoint {
  readonly day: number
  readonly percent: number
}

export const MIN_POINTS_FOR_TREND = 3
/** How many recent days the trend is based on. */
export const TREND_WINDOW_DAYS = 7

export type Forecast =
  | { readonly available: true; readonly perDay: number; readonly daysLeft: number }
  | { readonly available: false; readonly reason: string }

/** Least-squares slope of percent per day over the most recent points. */
export function trendPerDay(points: readonly HistoryPoint[]): number | null {
  const recent = [...points].sort((a, b) => a.day - b.day).slice(-TREND_WINDOW_DAYS)
  if (recent.length < MIN_POINTS_FOR_TREND) return null
  const n = recent.length
  const meanX = recent.reduce((s, p) => s + p.day, 0) / n
  const meanY = recent.reduce((s, p) => s + p.percent, 0) / n
  let num = 0
  let den = 0
  for (const p of recent) {
    num += (p.day - meanX) * (p.percent - meanY)
    den += (p.day - meanX) ** 2
  }
  if (den === 0) return null
  return num / den
}

/** Days until the resource reaches zero at the current trend. */
export function forecastEmpty(points: readonly HistoryPoint[]): Forecast {
  const slope = trendPerDay(points)
  if (slope === null) {
    return { available: false, reason: 'Not enough recorded days yet. Forecasts start after three days of data.' }
  }
  if (slope >= 0) {
    return { available: false, reason: 'This resource is not falling, so no run-out date is predicted.' }
  }
  const sorted = [...points].sort((a, b) => a.day - b.day)
  const current = sorted[sorted.length - 1]!.percent
  if (current <= 0) return { available: true, perDay: slope, daysLeft: 0 }
  return { available: true, perDay: slope, daysLeft: current / -slope }
}

/**
 * What-if: the same resource if daily use were multiplied by `useFactor`.
 * This is a hypothetical scenario only. It never changes the mission.
 */
export function whatIfEmpty(points: readonly HistoryPoint[], useFactor: number): Forecast {
  if (!Number.isFinite(useFactor) || useFactor <= 0) {
    return { available: false, reason: 'Choose a use factor above zero.' }
  }
  const base = forecastEmpty(points)
  if (!base.available) return base
  const perDay = base.perDay * useFactor
  return { available: true, perDay, daysLeft: base.daysLeft / useFactor }
}

/**
 * Validates stored history. Anything malformed is dropped, so a corrupted save can never crash the screen.
 */
export function parseHistory(raw: unknown): Readonly<Record<string, HistoryPoint[]>> {
  const out: Record<string, HistoryPoint[]> = {}
  if (typeof raw !== 'object' || raw === null) return out
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(value)) continue
    out[key] = value.filter(
      (p): p is HistoryPoint =>
        typeof p === 'object' && p !== null &&
        Number.isFinite((p as HistoryPoint).day) &&
        Number.isFinite((p as HistoryPoint).percent),
    )
  }
  return out
}
