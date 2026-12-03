// src/features/game/HabitatDiagram.tsx
// Live habitat map: rooms light up or go dark with resources, with the cause shown.
import { getRoomStates, type HabitatInputs } from '@/visuals/habitat'
import { RoomLight, StatusIcon } from './StatusIcon'

export function HabitatDiagram(props: HabitatInputs): JSX.Element {
  const rooms = getRoomStates(props)
  return (
    <section aria-label="Habitat map" className="sh-hud-panel sh-habitat-panel">
      <div className="sh-hud-title">HABITAT MAP</div>
      <ul className="sh-room-list">
        {rooms.map((r) => (
          <li key={r.id} data-lit={r.lit} title={r.cause} className={r.lit ? 'lit' : 'dark'}>
            <RoomLight lit={r.lit} />
            <span>{r.name}</span>
            <b className={`lvl-${r.status.level}`}><StatusIcon level={r.status.level} size={12} /> {r.status.text}</b>
            {!r.lit || r.status.level !== 'ok' ? <small>{r.cause}</small> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
