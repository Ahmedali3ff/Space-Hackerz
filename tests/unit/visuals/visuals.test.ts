import { describe, it, expect } from 'vitest'
import { getPlanetTheme, isStormActive } from '@/visuals/planet-theme'
import { getStatus, getRoomStates } from '@/visuals/habitat'

describe('planet theme', () => {
  it('differs per planet and gets dustier in a storm', () => {
    expect(getPlanetTheme('mars', false).skyBottom).not.toBe(getPlanetTheme('moon', false).skyBottom)
    expect(getPlanetTheme('mars', true).dust).toBeGreaterThan(getPlanetTheme('mars', false).dust)
    expect(getPlanetTheme('moon', false).shadowLength).toBe('long')
  })
  it('detects storms but not the all-clear', () => {
    expect(isStormActive(['global-dust-storm'])).toBe(true)
    expect(isStormActive(['solar-flare-warning'])).toBe(true)
    expect(isStormActive(['dust-storm-clears'])).toBe(false)
    expect(isStormActive([])).toBe(false)
  })
})

describe('habitat', () => {
  it('status always has icon and text', () => {
    expect(getStatus(80)).toMatchObject({ level: 'ok', text: 'OK' })
    expect(getStatus(20)).toMatchObject({ level: 'warning', text: 'LOW' })
    expect(getStatus(5)).toMatchObject({ level: 'critical', text: 'CRITICAL' })
    for (const p of [0, 20, 80]) expect(getStatus(p).icon.length).toBeGreaterThan(0)
  })
  it('darkens the room whose resource is critical', () => {
    const rooms = getRoomStates({ oxygen: 5, water: 80, food: 80, energy: 80 })
    expect(rooms.find((r) => r.id === 'life-support')!.lit).toBe(false)
    expect(rooms.find((r) => r.id === 'water')!.lit).toBe(true)
    expect(rooms.find((r) => r.id === 'life-support')!.cause).toContain('Oxygen')
  })
  it('blackout darkens everything and explains why', () => {
    const rooms = getRoomStates({ oxygen: 80, water: 80, food: 80, energy: 5 })
    expect(rooms.every((r) => !r.lit)).toBe(true)
    expect(rooms.find((r) => r.id === 'water')!.cause).toContain('No power')
  })
})
