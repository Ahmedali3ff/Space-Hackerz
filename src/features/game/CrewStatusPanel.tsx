// src/features/game/CrewStatusPanel.tsx
// Compact crew morale + combo + crew roster, derived from the decision log.
import { useMemo } from 'react'
import { calculateCombo } from '@simulation/core/combo'
import { calculateMorale } from '@simulation/crew/morale'
import { LOW_MORALE_THRESHOLD } from '@simulation/crew/crew-types'
import { getDefaultCrew } from '@simulation/crew/default-crew'
import { crewRoleLabel, moraleLabel } from '@simulation/crew/crew-labels'
import type { DecisionLogEntry } from '@simulation/types'

interface Props {
  readonly decisionLog: readonly DecisionLogEntry[]
  readonly crewSize: number
}

export function CrewStatusPanel({ decisionLog, crewSize }: Props): JSX.Element {
  const morale = useMemo(() => calculateMorale(decisionLog), [decisionLog])
  const combo = useMemo(() => calculateCombo(decisionLog), [decisionLog])
  const crew = useMemo(() => getDefaultCrew(crewSize), [crewSize])
  const label = moraleLabel(morale)
  return (
    <aside
      aria-label="Crew status"
      style={{
        position: 'fixed', top: 150, left: 16, width: 190, padding: 10, borderRadius: 12,
        background: 'rgba(2,6,23,0.8)', color: '#e2e8f0', fontSize: 12, zIndex: 20,
      }}
    >
      <div><b>{label.icon} Morale: {label.text}</b> ({morale})</div>
      <div style={{ height: 6, background: '#334155', borderRadius: 3, margin: '4px 0 8px' }}>
        <div style={{ width: `${morale}%`, height: '100%', borderRadius: 3, background: morale < LOW_MORALE_THRESHOLD ? '#e56857' : '#49bda9' }} />
      </div>
      <div>🔥 Combo: x{combo.currentStreak} (best {combo.bestStreak}, +{combo.bonusPoints} pts)</div>
      <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
        {crew.map((m) => <li key={m.id}>{crewRoleLabel(m.role).icon} {m.name}: {crewRoleLabel(m.role).perk}</li>)}
      </ul>
    </aside>
  )
}
