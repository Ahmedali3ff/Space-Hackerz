import { describe, it, expect } from 'vitest'
import { getTimerTickIntervalMs, isGameSpeed, GAME_SPEEDS } from '../../../src/player-control/game-speed'

describe('game speed', () => {
  it('supports 1x and 2x', () => {
    expect(GAME_SPEEDS).toEqual([1, 2])
    expect(isGameSpeed(1)).toBe(true)
    expect(isGameSpeed(2)).toBe(true)
    expect(isGameSpeed(3)).toBe(false)
    expect(isGameSpeed('1')).toBe(false)
  })

  it('ticks once per second at 1x and twice per second at 2x', () => {
    expect(getTimerTickIntervalMs(1, { paused: false, planning: false })).toBe(1000)
    expect(getTimerTickIntervalMs(2, { paused: false, planning: false })).toBe(500)
  })

  it('does not tick while paused', () => {
    expect(getTimerTickIntervalMs(1, { paused: true, planning: false })).toBeNull()
    expect(getTimerTickIntervalMs(2, { paused: true, planning: false })).toBeNull()
  })

  it('does not tick during a planning phase', () => {
    expect(getTimerTickIntervalMs(1, { paused: false, planning: true })).toBeNull()
    expect(getTimerTickIntervalMs(2, { paused: false, planning: true })).toBeNull()
  })
})
