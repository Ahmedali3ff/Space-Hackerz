// src/simulation/core/combo.ts
// Combo scoring for consecutive optimal decisions.
// Pure derivation from the decision log — no extra engine state, so undo and
// replay stay consistent automatically. NO React, Zustand, or Phaser imports.

import type { DecisionLogEntry } from '@simulation/types'

export interface ComboState {
  /** Current run of consecutive optimal decisions (ends at the log's end). */
  readonly currentStreak: number
  /** Longest run of consecutive optimal decisions in the log. */
  readonly bestStreak: number
  /** Score multiplier from the best streak: 1 + 0.1 per decision, max 2x. */
  readonly multiplier: number
  /** Flat bonus points: 25 per decision in the best streak. */
  readonly bonusPoints: number
}

export const COMBO_MULTIPLIER_STEP = 0.1
export const COMBO_MULTIPLIER_CAP = 2
export const COMBO_POINTS_PER_DECISION = 25

/**
 * Walks the decision log and computes the combo state. A non-optimal
 * decision breaks the current streak but never reduces the best streak.
 */
export function calculateCombo(decisionLog: readonly DecisionLogEntry[]): ComboState {
  let currentStreak = 0
  let bestStreak = 0
  for (const entry of decisionLog) {
    if (entry.wasOptimal) {
      currentStreak += 1
      if (currentStreak > bestStreak) bestStreak = currentStreak
    } else {
      currentStreak = 0
    }
  }
  const multiplier = Math.min(
    COMBO_MULTIPLIER_CAP,
    1 + bestStreak * COMBO_MULTIPLIER_STEP,
  )
  return {
    currentStreak,
    bestStreak,
    multiplier,
    bonusPoints: bestStreak * COMBO_POINTS_PER_DECISION,
  }
}
