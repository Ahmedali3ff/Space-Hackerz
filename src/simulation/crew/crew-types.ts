// src/simulation/crew/crew-types.ts
// Crew personalities for ASTRA.
// NO React, Zustand, or Phaser imports.

export type CrewRole = 'engineer' | 'medic' | 'scientist' | 'pilot'

export interface CrewMember {
  readonly id: string
  readonly name: string
  readonly role: CrewRole
}

export type CrewManifest = readonly CrewMember[]

export const MIN_MORALE = 0
export const MAX_MORALE = 100
export const STARTING_MORALE = 80

/** Below this morale the crew's performance starts to drop. */
export const LOW_MORALE_THRESHOLD = 40
