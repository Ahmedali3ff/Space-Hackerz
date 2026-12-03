// src/visuals/habitat.ts
// Habitat rooms light up or go dark with the resources they depend on, and
// every state has an icon + text (never colour only). Pure.
export type StatusLevel = 'ok' | 'warning' | 'critical'

export interface StatusBadge { readonly level: StatusLevel; readonly icon: string; readonly text: string }

export function getStatus(percent: number): StatusBadge {
  if (percent < 15) return { level: 'critical', icon: '⛔', text: 'CRITICAL' }
  if (percent < 35) return { level: 'warning', icon: '⚠️', text: 'LOW' }
  return { level: 'ok', icon: '✅', text: 'OK' }
}

export interface HabitatInputs {
  readonly oxygen: number
  readonly water: number
  readonly food: number
  readonly energy: number
}

export interface RoomState {
  readonly id: 'life-support' | 'water' | 'greenhouse' | 'power' | 'quarters'
  readonly name: string
  readonly lit: boolean
  readonly status: StatusBadge
  readonly cause: string
}

/** Rooms go dark when their resource is critical; Power Core failure dims all. */
export function getRoomStates(inputs: HabitatInputs): readonly RoomState[] {
  const blackout = inputs.energy < 15
  const room = (id: RoomState['id'], name: string, label: string, value: number): RoomState => {
    const status = getStatus(value)
    const lit = !blackout && status.level !== 'critical'
    const cause = blackout && id !== 'power'
      ? 'No power: the whole base is dark'
      : `${label} ${Math.round(value)}%${status.level === 'ok' ? '' : ': this room is struggling'}`
    return { id, name, lit, status, cause }
  }
  const quartersValue = Math.min(inputs.oxygen, inputs.water, inputs.food)
  return [
    room('life-support', 'Life Support', 'Oxygen', inputs.oxygen),
    room('water', 'Water Recycler', 'Water', inputs.water),
    room('greenhouse', 'Greenhouse', 'Food', inputs.food),
    room('power', 'Power Core', 'Energy', inputs.energy),
    room('quarters', 'Crew Quarters', 'Lowest supply', quartersValue),
  ]
}
