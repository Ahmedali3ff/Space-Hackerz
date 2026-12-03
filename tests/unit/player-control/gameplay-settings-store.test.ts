import { describe, it, expect, beforeEach } from 'vitest'
import { useGameplaySettingsStore } from '../../../src/store/gameplay-settings-store'
import { DEFAULT_KEY_BINDINGS } from '../../../src/player-control/keybindings'

describe('gameplay settings store', () => {
  beforeEach(() => {
    useGameplaySettingsStore.setState({
      difficulty: 'normal',
      gameSpeed: 1,
      startInPlanningMode: false,
      keyBindings: { ...DEFAULT_KEY_BINDINGS },
    })
  })

  it('stores difficulty, speed and planning defaults', () => {
    const store = useGameplaySettingsStore.getState()
    store.setDifficulty('hard')
    store.setGameSpeed(2)
    store.setStartInPlanningMode(true)
    const after = useGameplaySettingsStore.getState()
    expect(after.difficulty).toBe('hard')
    expect(after.gameSpeed).toBe(2)
    expect(after.startInPlanningMode).toBe(true)
  })

  it('rebinds a key when there is no conflict', () => {
    expect(useGameplaySettingsStore.getState().rebindKey('interact', 'f')).toBe(true)
    expect(useGameplaySettingsStore.getState().keyBindings.interact).toBe('f')
  })

  it('refuses a conflicting rebind and keeps the old binding', () => {
    expect(useGameplaySettingsStore.getState().rebindKey('interact', 'w')).toBe(false)
    expect(useGameplaySettingsStore.getState().keyBindings.interact).toBe('e')
  })

  it('resets bindings to defaults', () => {
    useGameplaySettingsStore.getState().rebindKey('interact', 'f')
    useGameplaySettingsStore.getState().resetKeyBindings()
    expect(useGameplaySettingsStore.getState().keyBindings).toEqual(DEFAULT_KEY_BINDINGS)
  })
})
