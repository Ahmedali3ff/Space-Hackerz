// src/features/game/ScienceCardPopup.tsx
// Shows a NASA science card after a correct event decision, then fades out.
import { useEffect, useState } from 'react'
import { findEventById } from '@simulation/events/event-engine'
import { getScienceCard, type ScienceCard } from '@/education/science-cards'
import type { DecisionLogEntry } from '@simulation/types'

export function cardForDecision(entry: DecisionLogEntry | undefined): ScienceCard | null {
  if (!entry || !entry.wasOptimal || entry.action.type !== 'RESOLVE_EVENT') return null
  const topic = findEventById(entry.action.eventId)?.affectedSystems[0]
  return topic ? getScienceCard(topic) : null
}

export function ScienceCardPopup({ decisionLog }: { readonly decisionLog: readonly DecisionLogEntry[] }): JSX.Element | null {
  const [card, setCard] = useState<ScienceCard | null>(null)
  const count = decisionLog.length
  useEffect(() => {
    const next = cardForDecision(decisionLog[count - 1])
    if (next === null) return
    setCard(next)
    const timer = window.setTimeout(() => setCard(null), 9000)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count])
  if (card === null) return null
  return (
    <aside
      role="status"
      aria-label="Science card"
      style={{
        position: 'fixed', bottom: 100, left: '50%', transform: 'translateX(-50%)', maxWidth: 420,
        background: '#0f172a', color: '#e2e8f0', border: '2px solid #1fc8c0', borderRadius: 14,
        padding: 14, zIndex: 40, fontSize: 14,
      }}
    >
      <b>🌟 Great call! Science card: {card.title}</b>
      <p style={{ margin: '6px 0' }}>{card.fact}</p>
      <small>Source: {card.source}</small>
      <button type="button" onClick={() => setCard(null)} style={{ float: 'right' }}>Close</button>
    </aside>
  )
}
