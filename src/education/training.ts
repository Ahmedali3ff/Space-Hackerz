// src/education/training.ts
// Personalised training: counts repeated mistakes per system and recommends
// what to practise. Pure.
import { findEventById } from '@simulation/events/event-engine'
import type { DecisionLogEntry, ResourceType } from '@simulation/types'

export type MistakeCounts = Readonly<Record<ResourceType, number>>

export const EMPTY_MISTAKES: MistakeCounts = { oxygen: 0, water: 0, food: 0, energy: 0 }

/** Counts suboptimal event decisions by the systems the event affects. */
export function countMistakes(decisionLog: readonly DecisionLogEntry[]): MistakeCounts {
  const counts: Record<ResourceType, number> = { ...EMPTY_MISTAKES }
  for (const entry of decisionLog) {
    if (entry.wasOptimal || entry.action.type !== 'RESOLVE_EVENT') continue
    const event = findEventById(entry.action.eventId)
    for (const system of event?.affectedSystems ?? []) counts[system] += 1
  }
  return counts
}

export function mergeMistakes(a: MistakeCounts, b: MistakeCounts): MistakeCounts {
  return {
    oxygen: a.oxygen + b.oxygen,
    water: a.water + b.water,
    food: a.food + b.food,
    energy: a.energy + b.energy,
  }
}

const TIPS: Readonly<Record<ResourceType, string>> = {
  oxygen: 'Watch oxygen early: crew size sets how fast it drops, so fix leaks and keep recyclers running before it is low.',
  water: 'Water is recycled, not endless. Protect the recycler and avoid wasteful choices when events hit water systems.',
  food: 'Food runs out slowly, then fast. Plan the greenhouse early and use emergency rations only when needed.',
  energy: 'Power drives everything. Keep panels clean and cut non-essential loads during storms.',
}

export interface TrainingRecommendation {
  readonly topic: ResourceType
  readonly mistakes: number
  readonly tip: string
}

/** Top weakness, or null when there are no repeated mistakes (2 or more). */
export function recommendTraining(counts: MistakeCounts): TrainingRecommendation | null {
  const ranked = (Object.keys(counts) as ResourceType[]).sort((a, b) => counts[b] - counts[a])
  const top = ranked[0]!
  if (counts[top] < 2) return null
  return { topic: top, mistakes: counts[top], tip: TIPS[top] }
}
