// src/simulation/challenges/daily-challenge.ts
// Daily seeded challenge: everyone who plays on the same date gets the same
// seed and setup, so scores are comparable. Pure — NO React/Zustand imports.

import type { PlanetId } from '@simulation/types'

export interface DailyChallenge {
  readonly dateKey: string // YYYY-MM-DD (UTC)
  readonly seed: number
  readonly planetId: PlanetId
  readonly crewSize: number
  readonly missionDurationDays: 30 | 60 | 90
  readonly title: string
}

export interface LeaderboardEntry {
  readonly name: string
  readonly score: number
  readonly dateKey: string
}

const TITLES: readonly string[] = [
  'Dust Storm Dash',
  'Quiet Orbit',
  'Cold Snap',
  'Solar Flare Watch',
  'Long Haul',
  'Supply Squeeze',
  'Night Shift',
]

/** UTC date key, e.g. "2026-12-03". */
export function getDateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** Deterministic 32-bit hash (FNV-1a) of a string. */
export function hashString(text: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Builds the challenge for a date key. Same key, same challenge. */
export function getDailyChallenge(dateKey: string): DailyChallenge {
  const seed = hashString(`astra-daily:${dateKey}`)
  const planetId: PlanetId = seed % 2 === 0 ? 'moon' : 'mars'
  const crewSize = 2 + (Math.floor(seed / 2) % 4) // 2..5
  const durations = [30, 60, 90] as const
  const missionDurationDays = durations[Math.floor(seed / 8) % 3]!
  const title = TITLES[Math.floor(seed / 32) % TITLES.length]!
  return { dateKey, seed, planetId, crewSize, missionDurationDays, title }
}

/** Adds a score, keeps the best `limit` for that date, highest first. */
export function addLeaderboardEntry(
  board: readonly LeaderboardEntry[],
  entry: LeaderboardEntry,
  limit = 10,
): readonly LeaderboardEntry[] {
  return [...board, entry]
    .sort((a, b) => b.score - a.score)
    .filter((e, _i, all) => all.filter((o) => o.dateKey === e.dateKey).indexOf(e) < limit)
}

export function leaderboardForDate(
  board: readonly LeaderboardEntry[],
  dateKey: string,
): readonly LeaderboardEntry[] {
  return board.filter((e) => e.dateKey === dateKey).sort((a, b) => b.score - a.score)
}
