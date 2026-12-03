// src/player-control/keybindings.ts
// Remappable keyboard controls for gameplay.
// Pure helpers — NO React, Zustand, or Phaser imports.

export type KeyAction =
  | 'moveUp'
  | 'moveDown'
  | 'moveLeft'
  | 'moveRight'
  | 'interact'
  | 'pause'
  | 'advanceDay'
  | 'planning'

export interface KeyActionInfo {
  readonly id: KeyAction
  readonly label: string
  readonly description: string
}

export const KEY_ACTIONS: readonly KeyActionInfo[] = [
  { id: 'moveUp', label: 'Move up', description: 'Walk forward through the habitat' },
  { id: 'moveDown', label: 'Move down', description: 'Walk backward' },
  { id: 'moveLeft', label: 'Move left', description: 'Strafe left' },
  { id: 'moveRight', label: 'Move right', description: 'Strafe right' },
  { id: 'interact', label: 'Interact', description: 'Enter the building you are standing next to' },
  { id: 'pause', label: 'Pause', description: 'Open or close the pause menu' },
  { id: 'advanceDay', label: 'End turn', description: 'Advance the mission by one day' },
  { id: 'planning', label: 'Planning mode', description: 'Freeze the mission timer while you plan' },
]

export type KeyBindings = Readonly<Record<KeyAction, string>>

/**
 * Default bindings. Arrow keys always work as a built-in secondary for
 * movement (see SECONDARY_MOVEMENT_KEYS) and are not remappable.
 */
export const DEFAULT_KEY_BINDINGS: KeyBindings = {
  moveUp: 'w',
  moveDown: 's',
  moveLeft: 'a',
  moveRight: 'd',
  interact: 'e',
  pause: 'escape',
  advanceDay: 'enter',
  planning: 'p',
}

/** Built-in secondary movement keys (always active, not remappable). */
export const SECONDARY_MOVEMENT_KEYS: Readonly<Record<KeyAction, readonly string[]>> = {
  moveUp: ['arrowup'],
  moveDown: ['arrowdown'],
  moveLeft: ['arrowleft'],
  moveRight: ['arrowright'],
  interact: [],
  pause: [],
  advanceDay: [],
  planning: [],
}

/**
 * Normalizes a KeyboardEvent key value to the canonical form used in
 * bindings: lowercase, with ' ' stored as 'space'.
 */
export function normalizeKey(key: string): string {
  const lowered = key.toLowerCase()
  return lowered === ' ' ? 'space' : lowered
}

/** Returns true when the pressed key triggers the action. */
export function matchesBinding(bindings: KeyBindings, action: KeyAction, key: string): boolean {
  const normalized = normalizeKey(key)
  if (bindings[action] === normalized) return true
  const secondary = SECONDARY_MOVEMENT_KEYS[action]
  return secondary !== undefined && secondary.includes(normalized)
}

/**
 * Returns the actions bound to a key other than `excludeAction`, so the
 * remapping UI can warn about (and refuse) conflicts.
 */
export function findKeyConflicts(
  bindings: KeyBindings,
  key: string,
  excludeAction: KeyAction,
): KeyAction[] {
  const normalized = normalizeKey(key)
  return (Object.keys(bindings) as KeyAction[]).filter(
    (action) => action !== excludeAction && bindings[action] === normalized,
  )
}

/**
 * Returns true when a key may be assigned to an action: it is a single
 * character or a known special key, and it is not one of the reserved
 * built-in secondary movement keys.
 */
export function isAssignableKey(key: string): boolean {
  const normalized = normalizeKey(key)
  if (normalized.length === 0) return false
  const reserved = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']
  if (reserved.includes(normalized)) return false
  // Single printable characters and common named keys are fine.
  if (normalized.length === 1) return true
  const named = ['escape', 'enter', 'space', 'tab', 'backspace', 'shift', 'control', 'alt']
  return named.includes(normalized)
}

/**
 * Returns a new bindings object with `action` bound to `key`, or null when
 * the key is not assignable or is already used by another action.
 */
export function remapKey(
  bindings: KeyBindings,
  action: KeyAction,
  key: string,
): KeyBindings | null {
  if (!isAssignableKey(key)) return null
  if (findKeyConflicts(bindings, key, action).length > 0) return null
  return { ...bindings, [action]: normalizeKey(key) }
}

/** Display label for a bound key, e.g. 'escape' → 'Esc', 'space' → 'Space'. */
export function keyDisplayLabel(key: string): string {
  if (key === 'space') return 'Space'
  if (key === 'escape') return 'Esc'
  if (key === 'enter') return 'Enter'
  if (key.startsWith('arrow')) return key.replace('arrow', 'Arrow ')
  return key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1)
}
