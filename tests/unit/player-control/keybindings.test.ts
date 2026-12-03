import { describe, it, expect } from 'vitest'
import {
  DEFAULT_KEY_BINDINGS,
  KEY_ACTIONS,
  normalizeKey,
  matchesBinding,
  findKeyConflicts,
  isAssignableKey,
  remapKey,
  keyDisplayLabel,
} from '../../../src/player-control/keybindings'

describe('keybindings', () => {
  it('has a default binding for every action', () => {
    for (const action of KEY_ACTIONS) {
      expect(DEFAULT_KEY_BINDINGS[action.id].length).toBeGreaterThan(0)
    }
  })

  it('normalizes keys to lowercase and space', () => {
    expect(normalizeKey('W')).toBe('w')
    expect(normalizeKey('Escape')).toBe('escape')
    expect(normalizeKey(' ')).toBe('space')
    expect(normalizeKey('ArrowUp')).toBe('arrowup')
  })

  it('matches the primary binding case-insensitively', () => {
    expect(matchesBinding(DEFAULT_KEY_BINDINGS, 'interact', 'e')).toBe(true)
    expect(matchesBinding(DEFAULT_KEY_BINDINGS, 'interact', 'E')).toBe(true)
    expect(matchesBinding(DEFAULT_KEY_BINDINGS, 'interact', 'q')).toBe(false)
  })

  it('always matches the built-in arrow keys for movement', () => {
    const rebound = { ...DEFAULT_KEY_BINDINGS, moveUp: 'i' }
    expect(matchesBinding(rebound, 'moveUp', 'i')).toBe(true)
    expect(matchesBinding(rebound, 'moveUp', 'ArrowUp')).toBe(true)
    expect(matchesBinding(rebound, 'moveUp', 'w')).toBe(false)
  })

  it('detects conflicts with other actions', () => {
    expect(findKeyConflicts(DEFAULT_KEY_BINDINGS, 'e', 'moveUp')).toEqual(['interact'])
    expect(findKeyConflicts(DEFAULT_KEY_BINDINGS, 'e', 'interact')).toEqual([])
  })

  it('accepts letters, digits and named keys; rejects arrow keys', () => {
    expect(isAssignableKey('q')).toBe(true)
    expect(isAssignableKey('7')).toBe(true)
    expect(isAssignableKey('Enter')).toBe(true)
    expect(isAssignableKey(' ')).toBe(true)
    expect(isAssignableKey('ArrowUp')).toBe(false)
    expect(isAssignableKey('')).toBe(false)
  })

  it('remaps a key and keeps other bindings intact', () => {
    const next = remapKey(DEFAULT_KEY_BINDINGS, 'interact', 'f')
    expect(next).not.toBeNull()
    expect(next!.interact).toBe('f')
    expect(next!.pause).toBe(DEFAULT_KEY_BINDINGS.pause)
  })

  it('refuses to remap onto a key used by another action', () => {
    expect(remapKey(DEFAULT_KEY_BINDINGS, 'interact', 'w')).toBeNull()
  })

  it('refuses unassignable keys', () => {
    expect(remapKey(DEFAULT_KEY_BINDINGS, 'interact', 'ArrowDown')).toBeNull()
  })

  it('formats display labels', () => {
    expect(keyDisplayLabel('w')).toBe('W')
    expect(keyDisplayLabel('escape')).toBe('Esc')
    expect(keyDisplayLabel('space')).toBe('Space')
    expect(keyDisplayLabel('enter')).toBe('Enter')
  })
})
