// src/features/game/HabitatDiagram.tsx
// Live habitat map: rooms light up or go dark with resources, with the cause shown.
import { getRoomStates, type HabitatInputs } from '@/visuals/habitat'

export function HabitatDiagram(props: HabitatInputs): JSX.Element {
  const rooms = getRoomStates(props)
  return (
    <section
      aria-label="Habitat map"
      style={{
        position: 'fixed', top: 200, right: 16, width: 230, padding: 10, borderRadius: 14,
        background: 'rgba(2,6,23,0.82)', color: '#e2e8f0', fontSize: 12, zIndex: 20,
      }}
    >
      <b>HABITAT MAP</b>
      <ul style={{ listStyle: 'none', margin: '6px 0 0', padding: 0, display: 'grid', gap: 4 }}>
        {rooms.map((r) => (
          <li
            key={r.id}
            data-lit={r.lit}
            title={r.cause}
            style={{
              padding: '4px 8px', borderRadius: 8,
              background: r.lit ? 'rgba(250,204,21,0.22)' : 'rgba(15,23,42,0.9)',
              border: `1px solid ${r.lit ? '#facc15' : '#334155'}`,
              opacity: r.lit ? 1 : 0.65,
              transition: 'background 0.5s, opacity 0.5s',
            }}
          >
            {r.lit ? '💡' : '🌑'} {r.name} {r.status.icon} {r.status.text}
            <div style={{ fontSize: 10, opacity: 0.8 }}>{r.cause}</div>
          </li>
        ))}
      </ul>
    </section>
  )
}
