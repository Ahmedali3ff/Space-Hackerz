// src/simulation/crew/morale.ts
// Crew morale, derived purely from the decision log so undo/replay stay
// consistent: morale is never separate engine state.
// NO React, Zustand, or Phaser imports.

import type { DecisionLogEntry } from '@simulation/types'
import { MAX_MORALE, MIN_MORALE, STARTING_MORALE, LOW_MORALE_THRESHOLD } from './crew-types'

/** Morale deltas per decision outcome. */
export const MORALE_OPTIMAL_BONUS = 4
export const MORALE_SUBOPTIMAL_PENALTY = -6
export const MORALE_FAULT_PENALTY = -8

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Computes crew morale from the decision log: optimal choices lift morale,
 * poor choices and steps that produced new faults drag it down.
 */
export function calculateMorale(decisionLog: readonly DecisionLogEntry[]): number {
  let morale = STARTING_MORALE
  for (const entry of decisionLog) {
    morale += entry.wasOptimal ? MORALE_OPTIMAL_BONUS : MORALE_SUBOPTIMAL_PENALTY
    if (entry.resultSummary.includes('New faults:')) {
      morale += MORALE_FAULT_PENALTY
    }
    morale = clamp(morale, MIN_MORALE, MAX_MORALE)
  }
  return morale
}

/**
 * Performance factor (0.7 – 1.0) applied to life support efficiency.
 * Full performance at or above the low-morale threshold; linear drop below
 * it, bottoming out at 70% so a miserable crew is weakened but never dead.
 */
export function moralePerformanceFactor(morale: number): number {
  if (morale >= LOW_MORALE_THRESHOLD) return 1
  const t = clamp(morale, MIN_MORALE, LOW_MORALE_THRESHOLD) / LOW_MORALE_THRESHOLD
  return 0.7 + 0.3 * t
}
