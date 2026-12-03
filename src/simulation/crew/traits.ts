// src/simulation/crew/traits.ts
// Crew role traits: each specialist softens a class of problem.
// Pure functions — NO React, Zustand, or Phaser imports.

import type { EventConsequence } from '@simulation/types'
import type { CrewManifest, CrewRole } from './crew-types'

export function hasRole(crew: CrewManifest | undefined, role: CrewRole): boolean {
  return crew !== undefined && crew.some((member) => member.role === role)
}

/** Engineers recover 25% of solar panel area lost to an event choice. */
export const ENGINEER_PANEL_RECOVERY = 0.25

/** Medics cut the radiation effect of an event choice by half. */
export const MEDIC_RADIATION_FACTOR = 0.5

/** Scientists extend positive life-support efficiency effects by 50%. */
export const SCIENTIST_EFFICIENCY_BOOST = 1.5

/**
 * Applies crew traits to an event consequence before it takes effect.
 * Traits only ever soften negative effects or boost positive ones; they
 * never make a consequence worse.
 */
export function applyCrewTraits(
  consequence: EventConsequence,
  crew: CrewManifest | undefined,
): EventConsequence {
  if (crew === undefined || crew.length === 0) return consequence
  let adjusted = consequence

  if (hasRole(crew, 'engineer') && adjusted.solarPanelAreaLoss_m2 !== undefined && adjusted.solarPanelAreaLoss_m2 > 0) {
    adjusted = {
      ...adjusted,
      solarPanelAreaLoss_m2: adjusted.solarPanelAreaLoss_m2 * (1 - ENGINEER_PANEL_RECOVERY),
    }
  }

  if (hasRole(crew, 'medic') && adjusted.radiationModifier !== undefined && adjusted.radiationModifier > 0) {
    adjusted = { ...adjusted, radiationModifier: adjusted.radiationModifier * MEDIC_RADIATION_FACTOR }
  }

  if (
    hasRole(crew, 'scientist') &&
    adjusted.lifeSupportEfficiencyModifier !== undefined &&
    adjusted.lifeSupportEfficiencyModifier > 0
  ) {
    adjusted = {
      ...adjusted,
      lifeSupportEfficiencyModifier: adjusted.lifeSupportEfficiencyModifier * SCIENTIST_EFFICIENCY_BOOST,
    }
  }

  return adjusted
}
