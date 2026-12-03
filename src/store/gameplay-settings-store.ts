// src/store/gameplay-settings-store.ts
// Persisted player-control settings: difficulty, game speed, planning mode
// default, and keyboard bindings. Read by the gameplay screen, the settings
// screen, and the 3D world (movement keys).

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Difficulty } from '@/player-control/difficulty'
import { DEFAULT_DIFFICULTY, isDifficulty } from '@/player-control/difficulty'
import type { GameSpeed } from '@/player-control/game-speed'
import { DEFAULT_GAME_SPEED, isGameSpeed } from '@/player-control/game-speed'
import type { KeyAction, KeyBindings } from '@/player-control/keybindings'
import { DEFAULT_KEY_BINDINGS, remapKey } from '@/player-control/keybindings'

interface GameplaySettingsState {
  readonly difficulty: Difficulty
  readonly gameSpeed: GameSpeed
  /** When true, missions start in planning mode (mission timer frozen). */
  readonly startInPlanningMode: boolean
  readonly keyBindings: KeyBindings
}

interface GameplaySettingsActions {
  setDifficulty: (difficulty: Difficulty) => void
  setGameSpeed: (speed: GameSpeed) => void
  setStartInPlanningMode: (value: boolean) => void
  /**
   * Attempts to bind `key` to `action`. Returns true on success; false when
   * the key is not assignable or conflicts with another action.
   */
  rebindKey: (action: KeyAction, key: string) => boolean
  resetKeyBindings: () => void
}

export type GameplaySettingsStore = GameplaySettingsState & GameplaySettingsActions

export const useGameplaySettingsStore = create<GameplaySettingsStore>()(persist((set, get) => ({
  difficulty: DEFAULT_DIFFICULTY,
  gameSpeed: DEFAULT_GAME_SPEED,
  startInPlanningMode: false,
  keyBindings: DEFAULT_KEY_BINDINGS,

  setDifficulty: (difficulty) => set({ difficulty }),
  setGameSpeed: (speed) => set({ gameSpeed: speed }),
  setStartInPlanningMode: (value) => set({ startInPlanningMode: value }),

  rebindKey: (action, key) => {
    const next = remapKey(get().keyBindings, action, key)
    if (next === null) return false
    set({ keyBindings: next })
    return true
  },

  resetKeyBindings: () => set({ keyBindings: DEFAULT_KEY_BINDINGS }),
}), {
  name: 'space-hackerz-gameplay-settings-v1',
  merge: (persisted, current) => {
    // Guard against stale or hand-edited localStorage values.
    const p = (persisted ?? {}) as Partial<GameplaySettingsState>
    return {
      ...current,
      difficulty: isDifficulty(p.difficulty) ? p.difficulty : current.difficulty,
      gameSpeed: isGameSpeed(p.gameSpeed) ? p.gameSpeed : current.gameSpeed,
      startInPlanningMode: typeof p.startInPlanningMode === 'boolean' ? p.startInPlanningMode : current.startInPlanningMode,
      keyBindings: { ...DEFAULT_KEY_BINDINGS, ...(p.keyBindings ?? {}) },
    }
  },
}))

export const gameplaySettingsStore = useGameplaySettingsStore
