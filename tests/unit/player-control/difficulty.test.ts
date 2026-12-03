import { describe, it, expect } from 'vitest'
import {
  DIFFICULTY_INFO,
  DEFAULT_DIFFICULTY,
  isDifficulty,
  scaleResourcesForDifficulty,
} from '../../../src/player-control/difficulty'
import type { ResourceSnapshot } from '../../../src/simulation/types'

const BASE: ResourceSnapshot = {
  oxygen_kg: 100,
  water_kg: 300,
  food_kg: 180,
  energy_kWh: 160,
  cumulativeRadiation_mSv: 0,
}

describe('difficulty presets', () => {
  it('has exactly three difficulties with clear labels', () => {
    expect(Object.keys(DIFFICULTY_INFO).sort()).toEqual(['easy', 'hard', 'normal'])
    for (const info of Object.values(DIFFICULTY_INFO)) {
      expect(info.label.length).toBeGreaterThan(0)
      expect(info.description.length).toBeGreaterThan(0)
    }
  })

  it('defaults to normal', () => {
    expect(DEFAULT_DIFFICULTY).toBe('normal')
    expect(DIFFICULTY_INFO.normal.resourceMultiplier).toBe(1)
  })

  it('easy gives more supplies and hard gives fewer', () => {
    expect(DIFFICULTY_INFO.easy.resourceMultiplier).toBeGreaterThan(1)
    expect(DIFFICULTY_INFO.hard.resourceMultiplier).toBeLessThan(1)
  })

  it('validates difficulty values', () => {
    expect(isDifficulty('easy')).toBe(true)
    expect(isDifficulty('normal')).toBe(true)
    expect(isDifficulty('hard')).toBe(true)
    expect(isDifficulty('impossible')).toBe(false)
    expect(isDifficulty(undefined)).toBe(false)
    expect(isDifficulty(2)).toBe(false)
  })
})

describe('scaleResourcesForDifficulty', () => {
  it('normal difficulty returns the same reserves', () => {
    expect(scaleResourcesForDifficulty(BASE, 'normal')).toEqual(BASE)
  })

  it('easy scales reserves up by 25%', () => {
    const scaled = scaleResourcesForDifficulty(BASE, 'easy')
    expect(scaled.oxygen_kg).toBeCloseTo(125)
    expect(scaled.water_kg).toBeCloseTo(375)
    expect(scaled.food_kg).toBeCloseTo(225)
    expect(scaled.energy_kWh).toBeCloseTo(200)
  })

  it('hard scales reserves down by 20%', () => {
    const scaled = scaleResourcesForDifficulty(BASE, 'hard')
    expect(scaled.oxygen_kg).toBeCloseTo(80)
    expect(scaled.water_kg).toBeCloseTo(240)
    expect(scaled.food_kg).toBeCloseTo(144)
    expect(scaled.energy_kWh).toBeCloseTo(128)
  })

  it('never scales cumulative radiation', () => {
    const withDose = { ...BASE, cumulativeRadiation_mSv: 5 }
    expect(scaleResourcesForDifficulty(withDose, 'easy').cumulativeRadiation_mSv).toBe(5)
    expect(scaleResourcesForDifficulty(withDose, 'hard').cumulativeRadiation_mSv).toBe(5)
  })
})
