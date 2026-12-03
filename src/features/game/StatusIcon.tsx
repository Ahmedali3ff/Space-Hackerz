// src/features/game/StatusIcon.tsx
// Vector icons for status levels and crew roles. SVG, so they never show as
// missing-glyph boxes on devices without an emoji font.
import {
  CheckCircle, Warning, WarningOctagon, Lightbulb, MoonStars, Wrench, Stethoscope, Flask, Rocket,
  Smiley, SmileyMeh, SmileySad, Fire,
} from '@phosphor-icons/react'
import type { StatusLevel } from '@/visuals/habitat'
import type { CrewRole } from '@simulation/crew/crew-types'

export function StatusIcon({ level, size = 14 }: { readonly level: StatusLevel; readonly size?: number }): JSX.Element {
  if (level === 'critical') return <WarningOctagon size={size} weight="fill" color="#f87171" aria-hidden="true" />
  if (level === 'warning') return <Warning size={size} weight="fill" color="#fbbf24" aria-hidden="true" />
  return <CheckCircle size={size} weight="fill" color="#34d399" aria-hidden="true" />
}

export function RoomLight({ lit, size = 15 }: { readonly lit: boolean; readonly size?: number }): JSX.Element {
  return lit
    ? <Lightbulb size={size} weight="fill" color="#facc15" aria-hidden="true" />
    : <MoonStars size={size} weight="regular" color="#64748b" aria-hidden="true" />
}

export function RoleIcon({ role, size = 14 }: { readonly role: CrewRole; readonly size?: number }): JSX.Element {
  const props = { size, weight: 'fill' as const, color: '#7dd3fc', 'aria-hidden': true as const }
  switch (role) {
    case 'engineer': return <Wrench {...props} />
    case 'medic': return <Stethoscope {...props} />
    case 'scientist': return <Flask {...props} />
    case 'pilot': return <Rocket {...props} />
  }
}

export function MoraleIcon({ morale, size = 16 }: { readonly morale: number; readonly size?: number }): JSX.Element {
  if (morale >= 70) return <Smiley size={size} weight="fill" color="#34d399" aria-hidden="true" />
  if (morale >= 40) return <SmileyMeh size={size} weight="fill" color="#fbbf24" aria-hidden="true" />
  return <SmileySad size={size} weight="fill" color="#f87171" aria-hidden="true" />
}

export function ComboIcon({ size = 16 }: { readonly size?: number }): JSX.Element {
  return <Fire size={size} weight="fill" color="#fb923c" aria-hidden="true" />
}
