import { describe, it, expect } from 'vitest'
import { calculateCombo, COMBO_MULTIPLIER_CAP } from '../../../src/simulation/core/combo'
import type { DecisionLogEntry } from '../../../src/simulation/types'

function entry(wasOptimal: boolean, day: number): DecisionLogEntry {
  return { missionDay: day, action: { type: 'ADVANCE_DAY' }, resultSummary: 'ok', wasOptimal }
}

describe('calculateCombo', () => {
  it('empty log gives a neutral combo', () => {
    const combo = calculateCombo([])
    expect(combo).toEqual({ currentStreak: 0, bestStreak: 0, multiplier: 1, bonusPoints: 0 })
  })

  it('counts a run of optimal decisions', () => {
    const combo = calculateCombo([entry(true, 1), entry(true, 2), entry(true, 3)])
    expect(combo.currentStreak).toBe(3)
    expect(combo.bestStreak).toBe(3)
    expect(combo.multiplier).toBeCloseTo(1.3)
    expect(combo.bonusPoints).toBe(75)
  })

  it('a mistake breaks the current streak but keeps the best', () => {
    const combo = calculateCombo([
      entry(true, 1), entry(true, 2), entry(true, 3),
      entry(false, 4),
      entry(true, 5),
    ])
    expect(combo.currentStreak).toBe(1)
    expect(combo.bestStreak).toBe(3)
  })

  it('caps the multiplier', () => {
    const log = Array.from({ length: 30 }, (_, i) => entry(true, i + 1))
    expect(calculateCombo(log).multiplier).toBe(COMBO_MULTIPLIER_CAP)
  })
})
