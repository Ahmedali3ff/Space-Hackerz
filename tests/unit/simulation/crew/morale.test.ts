import { describe, it, expect } from 'vitest'
import { calculateMorale, moralePerformanceFactor } from '../../../../src/simulation/crew/morale'
import { STARTING_MORALE, MAX_MORALE, MIN_MORALE } from '../../../../src/simulation/crew/crew-types'
import type { DecisionLogEntry } from '../../../../src/simulation/types'

function entry(wasOptimal: boolean, summary = 'ok'): DecisionLogEntry {
  return { missionDay: 1, action: { type: 'ADVANCE_DAY' }, resultSummary: summary, wasOptimal }
}

describe('calculateMorale', () => {
  it('starts at the starting morale with no decisions', () => {
    expect(calculateMorale([])).toBe(STARTING_MORALE)
  })

  it('rises with optimal decisions', () => {
    expect(calculateMorale([entry(true)])).toBeGreaterThan(STARTING_MORALE)
  })

  it('falls with poor decisions and faults', () => {
    const poor = calculateMorale([entry(false)])
    const faulty = calculateMorale([entry(true, 'New faults: OXYGEN_DEPLETED')])
    expect(poor).toBeLessThan(STARTING_MORALE)
    expect(faulty).toBeLessThan(STARTING_MORALE)
  })

  it('is clamped to [0, 100]', () => {
    const manyGood = Array.from({ length: 50 }, () => entry(true))
    const manyBad = Array.from({ length: 50 }, () => entry(false, 'New faults: X'))
    expect(calculateMorale(manyGood)).toBeLessThanOrEqual(MAX_MORALE)
    expect(calculateMorale(manyBad)).toBeGreaterThanOrEqual(MIN_MORALE)
  })
})

describe('moralePerformanceFactor', () => {
  it('is 1 at and above the threshold', () => {
    expect(moralePerformanceFactor(100)).toBe(1)
    expect(moralePerformanceFactor(40)).toBe(1)
  })

  it('drops linearly below the threshold and bottoms at 0.7', () => {
    expect(moralePerformanceFactor(0)).toBeCloseTo(0.7)
    const mid = moralePerformanceFactor(20)
    expect(mid).toBeGreaterThan(0.7)
    expect(mid).toBeLessThan(1)
  })
})
