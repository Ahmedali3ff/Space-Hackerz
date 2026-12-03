// src/education/replay.ts
// Mission replay timeline with "what if" alternatives. Pure.
import { findEventById } from '@simulation/events/event-engine'
import type { DecisionLogEntry } from '@simulation/types'

export interface ReplayEntry {
  readonly day: number
  readonly kind: 'event' | 'ration' | 'day'
  readonly title: string
  readonly chosenLabel: string | null
  readonly wasOptimal: boolean
  /** Only for suboptimal event choices: what the best choice was. */
  readonly whatIf: { readonly label: string; readonly why: string } | null
  readonly summary: string
}

export function buildReplay(decisionLog: readonly DecisionLogEntry[]): readonly ReplayEntry[] {
  return decisionLog.map((entry) => {
    const { action } = entry
    if (action.type === 'RESOLVE_EVENT') {
      const event = findEventById(action.eventId)
      const chosen = event?.choices.find((c) => c.id === action.choiceId)
      const best = event?.choices.find((c) => c.isOptimal)
      return {
        day: entry.missionDay,
        kind: 'event',
        title: event?.title ?? 'Event',
        chosenLabel: chosen?.label ?? null,
        wasOptimal: entry.wasOptimal,
        whatIf: !entry.wasOptimal && best ? { label: best.label, why: best.description } : null,
        summary: entry.resultSummary,
      }
    }
    return {
      day: entry.missionDay,
      kind: action.type === 'EMERGENCY_RATION' ? 'ration' : 'day',
      title: action.type === 'EMERGENCY_RATION' ? 'Emergency rations' : 'Advanced a day',
      chosenLabel: null,
      wasOptimal: entry.wasOptimal,
      whatIf: null,
      summary: entry.resultSummary,
    }
  })
}
