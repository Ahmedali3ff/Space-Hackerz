// src/features/game/CrewStatusPanel.tsx
// Compact crew morale + combo + crew roster, derived from the decision log.
import { useMemo } from 'react'
import { calculateCombo } from '@simulation/core/combo'
import { calculateMorale } from '@simulation/crew/morale'
import { LOW_MORALE_THRESHOLD } from '@simulation/crew/crew-types'
import { getDefaultCrew } from '@simulation/crew/default-crew'
import { crewRoleLabel, moraleLabel } from '@simulation/crew/crew-labels'
import type { DecisionLogEntry } from '@simulation/types'
import { ComboIcon, MoraleIcon, RoleIcon } from './StatusIcon'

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
    <aside aria-label="Crew status" className="sh-hud-panel sh-crew-panel">
      <div className="sh-hud-title">CREW</div>
      <div className="sh-hud-row">
        <MoraleIcon morale={morale} />
        <span>Morale <b>{label.text}</b></span>
        <em>{morale}</em>
      </div>
      <div className="sh-hud-bar" role="progressbar" aria-label="Crew morale" aria-valuenow={morale} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${morale}%`, background: morale < LOW_MORALE_THRESHOLD ? '#f87171' : '#2dd4bf' }} />
      </div>
      <div className="sh-hud-row">
        <ComboIcon />
        <span>Combo <b>x{combo.currentStreak}</b></span>
        <em>best {combo.bestStreak} · +{combo.bonusPoints}</em>
      </div>
      <ul className="sh-hud-list">
        {crew.map((m) => (
          <li key={m.id}>
            <RoleIcon role={m.role} />
            <span>{m.name}</span>
            <small>{crewRoleLabel(m.role).perk}</small>
          </li>
        ))}
      </ul>
    </aside>
  )
}
