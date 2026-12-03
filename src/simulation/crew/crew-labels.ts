// src/simulation/crew/crew-labels.ts
// Text + icon labels for crew UI (never colour-only). Pure.
import { LOW_MORALE_THRESHOLD, type CrewRole } from './crew-types'

export function crewRoleLabel(role: CrewRole): { icon: string; perk: string } {
  switch (role) {
    case 'engineer': return { icon: '🔧', perk: 'saves panels' }
    case 'medic': return { icon: '🩺', perk: 'halves radiation' }
    case 'scientist': return { icon: '🔬', perk: 'boosts life support' }
    case 'pilot': return { icon: '🚀', perk: 'steady hands' }
  }
}

export function moraleLabel(morale: number): { icon: string; text: string } {
  if (morale >= 70) return { icon: '😄', text: 'High' }
  if (morale >= LOW_MORALE_THRESHOLD) return { icon: '😐', text: 'Okay' }
  return { icon: '😟', text: 'Low' }
}
