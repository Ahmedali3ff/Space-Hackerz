// src/player-control/difficulty.ts
// Mission difficulty presets for ASTRA player control.
//
// Difficulty scales the resources the crew starts with. It never changes the
// simulation rules themselves, so every mission stays winnable and comparable.
// Pure functions — NO React, Zustand, or Phaser imports.

import type { ResourceSnapshot } from '@simulation/types'

export type Difficulty = 'easy' | 'normal' | 'hard'

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'normal', 'hard']

export interface DifficultyInfo {
  readonly id: Difficulty
  readonly label: string
  readonly description: string
  /** Multiplier applied to the starting resource reserves. */
  readonly resourceMultiplier: number
}

export const DIFFICULTY_INFO: Readonly<Record<Difficulty, DifficultyInfo>> = {
  easy: {
    id: 'easy',
    label: 'Explorer',
    description: '25% extra starting supplies. Learn the systems with room for mistakes.',
    resourceMultiplier: 1.25,
  },
  normal: {
    id: 'normal',
    label: 'Astronaut',
    description: 'The intended ASTRA mission experience.',
    resourceMultiplier: 1.0,
  },
  hard: {
    id: 'hard',
    label: 'Veteran',
    description: '20% fewer starting supplies. Every decision matters.',
    resourceMultiplier: 0.8,
  },
}

export const DEFAULT_DIFFICULTY: Difficulty = 'normal'

export function isDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'normal' || value === 'hard'
}

/**
 * Scales a starting resource snapshot for the chosen difficulty.
 * Radiation dose is not scaled (it always starts at zero).
 * Values are rounded to 2 decimals so HUD percentages stay clean.
 */
export function scaleResourcesForDifficulty(
  resources: ResourceSnapshot,
  difficulty: Difficulty,
): ResourceSnapshot {
  const multiplier = DIFFICULTY_INFO[difficulty].resourceMultiplier
  const scale = (value: number): number => Math.round(value * multiplier * 100) / 100
  return {
    oxygen_kg: scale(resources.oxygen_kg),
    water_kg: scale(resources.water_kg),
    food_kg: scale(resources.food_kg),
    energy_kWh: scale(resources.energy_kWh),
    cumulativeRadiation_mSv: resources.cumulativeRadiation_mSv,
  }
}
