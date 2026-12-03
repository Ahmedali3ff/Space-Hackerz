// src/simulation/crew/default-crew.ts
// Default crew roster: the first four roles cover every specialist, extra
// members cycle. Pure — NO React, Zustand, or Phaser imports.

import type { CrewManifest, CrewMember, CrewRole } from './crew-types'

const ROSTER: readonly { readonly name: string; readonly role: CrewRole }[] = [
  { name: 'Omar', role: 'engineer' },
  { name: 'Salma', role: 'medic' },
  { name: 'Yara', role: 'scientist' },
  { name: 'Karim', role: 'pilot' },
]

/** Builds a crew manifest of the requested size (at least 1 member). */
export function getDefaultCrew(crewSize: number): CrewManifest {
  const size = Math.max(1, Math.floor(crewSize))
  const members: CrewMember[] = []
  for (let i = 0; i < size; i++) {
    const base = ROSTER[i % ROSTER.length]!
    members.push({
      id: `crew-${i + 1}`,
      name: i < ROSTER.length ? base.name : `${base.name} ${Math.floor(i / ROSTER.length) + 1}`,
      role: base.role,
    })
  }
  return members
}
