// src/education/loadout.ts
// Pre-launch loadout: spend a small budget of points on extra supplies.
// Each point adds 10% to that starting resource. Pure.
import type { ResourceSnapshot, ResourceType } from '@simulation/types'

export type Loadout = Readonly<Record<ResourceType, number>>

export const LOADOUT_BUDGET = 6
export const LOADOUT_BONUS_PER_POINT = 0.1
export const EMPTY_LOADOUT: Loadout = { oxygen: 0, water: 0, food: 0, energy: 0 }

export function loadoutPointsUsed(loadout: Loadout): number {
  return loadout.oxygen + loadout.water + loadout.food + loadout.energy
}

/** Adds one point if there is budget left; otherwise returns the same loadout. */
export function addPoint(loadout: Loadout, topic: ResourceType): Loadout {
  if (loadoutPointsUsed(loadout) >= LOADOUT_BUDGET) return loadout
  return { ...loadout, [topic]: loadout[topic] + 1 }
}

export function removePoint(loadout: Loadout, topic: ResourceType): Loadout {
  if (loadout[topic] <= 0) return loadout
  return { ...loadout, [topic]: loadout[topic] - 1 }
}

/** Scales the starting resources by the loadout. Radiation is untouched. */
export function applyLoadout(initial: ResourceSnapshot, loadout: Loadout): ResourceSnapshot {
  const scale = (topic: ResourceType): number => 1 + loadout[topic] * LOADOUT_BONUS_PER_POINT
  return {
    ...initial,
    oxygen_kg: initial.oxygen_kg * scale('oxygen'),
    water_kg: initial.water_kg * scale('water'),
    food_kg: initial.food_kg * scale('food'),
    energy_kWh: initial.energy_kWh * scale('energy'),
  }
}
