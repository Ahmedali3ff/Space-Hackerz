import { describe, it, expect } from 'vitest'
import {
  valueNoise, fbm, makeCraters, generateHeightField, colorizeHeightField, MOON_PALETTE, makeRng,
} from '@/game3d/procedural-terrain'
import { QUALITY_PRESETS, isGraphicsQuality } from '@/game3d/quality'

describe('procedural terrain', () => {
  it('noise is deterministic and in range', () => {
    expect(valueNoise(3.3, 4.1, 5)).toBe(valueNoise(3.3, 4.1, 5))
    for (let i = 0; i < 50; i++) {
      const v = fbm(i * 0.37, i * 0.91, 3)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
    }
  })
  it('rng is seeded', () => {
    expect(makeRng(1)()).toBe(makeRng(1)())
    expect(makeRng(1)()).not.toBe(makeRng(2)())
  })
  it('makes the requested craters inside the unit square', () => {
    const c = makeCraters(10, 9, 0.1)
    expect(c).toHaveLength(10)
    for (const k of c) { expect(k.x).toBeLessThan(1); expect(k.r).toBeLessThanOrEqual(0.1) }
  })
  it('height field is deterministic, clamped, and has relief', () => {
    const opts = { seed: 4, craterCount: 6, craterRadius: 0.12, roughness: 0.5 }
    const a = generateHeightField(32, opts)
    const b = generateHeightField(32, opts)
    expect(Array.from(a.data)).toEqual(Array.from(b.data))
    const min = Math.min(...a.data), max = Math.max(...a.data)
    expect(min).toBeGreaterThanOrEqual(0)
    expect(max).toBeLessThanOrEqual(1)
    expect(max - min).toBeGreaterThan(0.1)
  })
  it('colorizes to opaque RGBA', () => {
    const f = generateHeightField(8, { seed: 1, craterCount: 1, craterRadius: 0.1, roughness: 0.4 })
    const px = colorizeHeightField(f, MOON_PALETTE, 2)
    expect(px).toHaveLength(8 * 8 * 4)
    expect(px[3]).toBe(255)
  })
})

describe('quality presets', () => {
  it('scale up from low to high', () => {
    expect(QUALITY_PRESETS.low.postProcessing).toBe(false)
    expect(QUALITY_PRESETS.high.shadowMapSize).toBeGreaterThan(QUALITY_PRESETS.low.shadowMapSize)
    expect(isGraphicsQuality('high')).toBe(true)
    expect(isGraphicsQuality('ultra')).toBe(false)
  })
})
