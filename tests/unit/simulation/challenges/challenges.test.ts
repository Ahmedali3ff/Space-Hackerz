import { describe, it, expect } from 'vitest'
import {
  getDailyChallenge, getDateKey, addLeaderboardEntry, leaderboardForDate, hashString,
} from '@simulation/challenges/daily-challenge'
import { BOSS_STAGES, scoreBossRun } from '@simulation/challenges/boss-mission'

describe('daily challenge', () => {
  it('is deterministic per date and differs across dates', () => {
    expect(getDailyChallenge('2026-12-03')).toEqual(getDailyChallenge('2026-12-03'))
    const seeds = new Set(['2026-12-03', '2026-12-04', '2026-12-05'].map((d) => getDailyChallenge(d).seed))
    expect(seeds.size).toBe(3)
  })
  it('stays in valid ranges', () => {
    for (let d = 1; d <= 28; d++) {
      const c = getDailyChallenge(`2026-11-${String(d).padStart(2, '0')}`)
      expect(['moon', 'mars']).toContain(c.planetId)
      expect(c.crewSize).toBeGreaterThanOrEqual(2)
      expect(c.crewSize).toBeLessThanOrEqual(5)
      expect([30, 60, 90]).toContain(c.missionDurationDays)
    }
  })
  it('formats UTC date keys and hashes stably', () => {
    expect(getDateKey(new Date('2026-12-03T23:30:00Z'))).toBe('2026-12-03')
    expect(hashString('a')).toBe(hashString('a'))
  })
  it('keeps a sorted, capped leaderboard per date', () => {
    let board: ReturnType<typeof addLeaderboardEntry> = []
    for (let i = 0; i < 12; i++) board = addLeaderboardEntry(board, { name: `p${i}`, score: i * 10, dateKey: 'd1' })
    board = addLeaderboardEntry(board, { name: 'other', score: 5, dateKey: 'd2' })
    const d1 = leaderboardForDate(board, 'd1')
    expect(d1).toHaveLength(10)
    expect(d1[0]!.score).toBe(110)
    expect(leaderboardForDate(board, 'd2')).toHaveLength(1)
  })
})

describe('boss mission', () => {
  it('has 3 stages, each with exactly one best choice', () => {
    expect(BOSS_STAGES).toHaveLength(3)
    for (const s of BOSS_STAGES) expect(s.choices.filter((c) => c.quality === 2)).toHaveLength(1)
  })
  it('grades runs', () => {
    expect(scoreBossRun(['a', 'a', 'a']).grade).toBe('defeated')
    expect(scoreBossRun(['a', 'a', 'c']).grade).toBe('defeated')
    expect(scoreBossRun(['a', 'b', 'c']).grade).toBe('narrow')
    expect(scoreBossRun(['b', 'c', 'b']).grade).toBe('failed')
    expect(scoreBossRun([]).points).toBe(0)
  })
})

import { crewRoleLabel, moraleLabel } from '@simulation/crew/crew-labels'
describe('crew labels', () => {
  it('always give an icon and text', () => {
    for (const r of ['engineer', 'medic', 'scientist', 'pilot'] as const) {
      expect(crewRoleLabel(r).icon.length).toBeGreaterThan(0)
      expect(crewRoleLabel(r).perk.length).toBeGreaterThan(0)
    }
    expect(moraleLabel(90).text).toBe('High')
    expect(moraleLabel(50).text).toBe('Okay')
    expect(moraleLabel(10).text).toBe('Low')
  })
})
