import { describe, it, expect } from 'vitest'
import { generateEarthPixels } from '@/game3d/planet-texture'

describe('generateEarthPixels', () => {
  it('is deterministic and has ocean, land and clouds', () => {
    const a = generateEarthPixels(64, 32)
    const b = generateEarthPixels(64, 32)
    expect(Array.from(a.color.slice(0, 200))).toEqual(Array.from(b.color.slice(0, 200)))
    let blue = 0, green = 0, cloud = 0
    for (let i = 0; i < a.color.length; i += 4) {
      if (a.color[i + 2] > a.color[i + 1] && a.color[i + 2] > a.color[i]) blue++
      else green++
      if (a.clouds[i + 3] > 40) cloud++
    }
    expect(blue).toBeGreaterThan(0)
    expect(green).toBeGreaterThan(0)
    expect(cloud).toBeGreaterThan(0)
    expect(a.color[3]).toBe(255)
  })
})
