// src/store/daily-challenge-store.ts
// Persisted local leaderboard and the active daily seed.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  addLeaderboardEntry,
  type LeaderboardEntry,
} from '@simulation/challenges/daily-challenge'

interface DailyChallengeState {
  readonly leaderboard: readonly LeaderboardEntry[]
  /** Seed to use for the next mission start, or null for a normal run. */
  readonly activeSeed: number | null
  readonly activeDateKey: string | null
  readonly bossBest: number
  startDaily: (seed: number, dateKey: string) => void
  clearDaily: () => void
  submitScore: (entry: LeaderboardEntry) => void
  recordBoss: (points: number) => void
}

export const useDailyChallengeStore = create<DailyChallengeState>()(
  persist(
    (set) => ({
      leaderboard: [],
      activeSeed: null,
      activeDateKey: null,
      bossBest: 0,
      startDaily: (seed, dateKey) => set({ activeSeed: seed, activeDateKey: dateKey }),
      clearDaily: () => set({ activeSeed: null, activeDateKey: null }),
      submitScore: (entry) => set((s) => ({ leaderboard: addLeaderboardEntry(s.leaderboard, entry) })),
      recordBoss: (points) => set((s) => ({ bossBest: Math.max(s.bossBest, points) })),
    }),
    { name: 'space-hackerz-daily-v1' },
  ),
)
