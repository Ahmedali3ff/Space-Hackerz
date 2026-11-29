// Forecasts come from real recorded history. No trend means no prediction; what-if never changes real data.
import { describe, it, expect } from 'vitest'
import { trendPerDay, forecastEmpty, whatIfEmpty } from '@/ai/forecast/resource-forecast'

const falling = [
  { day: 1, percent: 100 }, { day: 2, percent: 90 }, { day: 3, percent: 80 }, { day: 4, percent: 70 },
]

describe('trend', () => {
  it('finds the daily change of a straight line', () => {
    expect(trendPerDay(falling)).toBeCloseTo(-10, 6)
  })

  it('needs at least three days', () => {
    expect(trendPerDay(falling.slice(0, 2))).toBeNull()
  })

  it('uses only the most recent days', () => {
    // Three old rising days, then seven falling days. Only the last seven count.
    const old = [{ day: 1, percent: 10 }, { day: 2, percent: 50 }, { day: 3, percent: 90 }]
    const recent = Array.from({ length: 7 }, (_, i) => ({ day: 11 + i, percent: 100 - i * 10 }))
    expect(trendPerDay([...old, ...recent])).toBeCloseTo(-10, 6)
  })
})

describe('forecastEmpty', () => {
  it('predicts days left from the current level and the trend', () => {
    const f = forecastEmpty(falling)
    expect(f.available).toBe(true)
    if (f.available) expect(f.daysLeft).toBeCloseTo(7, 6) // 70% at -10 per day
  })

  it('does not predict when the resource is not falling', () => {
    const rising = [{ day: 1, percent: 40 }, { day: 2, percent: 50 }, { day: 3, percent: 60 }]
    expect(forecastEmpty(rising).available).toBe(false)
  })

  it('says why when there is not enough history', () => {
    const f = forecastEmpty(falling.slice(0, 1))
    expect(f.available).toBe(false)
    if (!f.available) expect(f.reason).toMatch(/Not enough recorded days/)
  })
})

describe('what-if', () => {
  it('doubling use halves the time left, without changing the real forecast', () => {
    const base = forecastEmpty(falling)
    const doubled = whatIfEmpty(falling, 2)
    expect(base.available && doubled.available).toBe(true)
    if (base.available && doubled.available) {
      expect(doubled.daysLeft).toBeCloseTo(base.daysLeft / 2, 6)
      expect(doubled.perDay).toBeCloseTo(base.perDay * 2, 6)
    }
    expect(forecastEmpty(falling)).toEqual(base)
  })

  it('rejects a non-positive use factor', () => {
    expect(whatIfEmpty(falling, 0).available).toBe(false)
    expect(whatIfEmpty(falling, -1).available).toBe(false)
  })
})
