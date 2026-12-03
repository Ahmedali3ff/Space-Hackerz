// src/features/learn/LearnScreen.tsx
// Education hub: pre-launch loadout, personalised training, last-mission replay.
import { useNavigate } from 'react-router-dom'
import { useLearningStore } from '@store/learning-store'
import { useMissionStore } from '@store/mission-store'
import { addPoint, removePoint, loadoutPointsUsed, LOADOUT_BUDGET, LOADOUT_BONUS_PER_POINT } from '@/education/loadout'
import { recommendTraining } from '@/education/training'
import { buildReplay } from '@/education/replay'
import type { ResourceType } from '@simulation/types'

const card: React.CSSProperties = { background: 'rgba(15,23,42,0.85)', border: '1px solid #334155', borderRadius: 16, padding: 20, marginBottom: 20, color: '#e2e8f0' }
const btn: React.CSSProperties = { background: '#1fc8c0', color: '#04202a', border: 0, borderRadius: 10, padding: '8px 14px', fontWeight: 700, cursor: 'pointer', margin: '0 6px' }
const ITEMS: readonly { topic: ResourceType; icon: string; label: string }[] = [
  { topic: 'oxygen', icon: '🫁', label: 'Oxygen tanks' },
  { topic: 'water', icon: '💧', label: 'Water reserves' },
  { topic: 'food', icon: '🍖', label: 'Food packs' },
  { topic: 'energy', icon: '⚡', label: 'Spare batteries' },
]

export function LearnScreen(): JSX.Element {
  const navigate = useNavigate()
  const loadout = useLearningStore((s) => s.loadout)
  const setLoadout = useLearningStore((s) => s.setLoadout)
  const mistakes = useLearningStore((s) => s.mistakes)
  const resetMistakes = useLearningStore((s) => s.resetMistakes)
  const decisionLog = useMissionStore((s) => s.decisionLog)
  const training = recommendTraining(mistakes)
  const replay = buildReplay(decisionLog)
  const used = loadoutPointsUsed(loadout)

  return (
    <main style={{ minHeight: '100vh', background: '#020617', padding: 24 }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <button type="button" style={{ ...btn, margin: 0 }} onClick={() => navigate('/')}>← Back</button>
        <h1 style={{ color: '#fff' }}>Learn</h1>

        <section style={card} aria-label="Pre-launch loadout">
          <h2>🧳 Pre-launch loadout</h2>
          <p>Spend {LOADOUT_BUDGET} points on extra supplies. Each point adds {LOADOUT_BONUS_PER_POINT * 100}% to that starting resource. Used: {used} / {LOADOUT_BUDGET}</p>
          {ITEMS.map((item) => (
            <div key={item.topic} style={{ margin: '8px 0' }}>
              <span style={{ display: 'inline-block', width: 170 }}>{item.icon} {item.label}</span>
              <button type="button" style={btn} aria-label={`Remove ${item.label}`} onClick={() => setLoadout(removePoint(loadout, item.topic))}>−</button>
              <b>+{loadout[item.topic] * LOADOUT_BONUS_PER_POINT * 100}%</b>
              <button type="button" style={btn} aria-label={`Add ${item.label}`} disabled={used >= LOADOUT_BUDGET} onClick={() => setLoadout(addPoint(loadout, item.topic))}>+</button>
            </div>
          ))}
        </section>

        <section style={card} aria-label="Personalised training">
          <h2>🎯 Your training</h2>
          {training === null ? (
            <p>No repeated mistakes yet. Keep playing and we&apos;ll spot what to practise.</p>
          ) : (
            <>
              <p><b>Practise: {training.topic}</b> (missed {training.mistakes} times)</p>
              <p>{training.tip}</p>
              <button type="button" style={{ ...btn, margin: 0 }} onClick={resetMistakes}>Reset training</button>
            </>
          )}
        </section>

        <section style={card} aria-label="Mission replay">
          <h2>⏪ Last mission replay</h2>
          {replay.length === 0 ? <p>Finish a mission to see its replay here.</p> : (
            <ol>
              {replay.map((r, i) => (
                <li key={`${r.day}-${i}`} style={{ margin: '6px 0' }}>
                  <b>Day {r.day}: {r.title}</b> {r.wasOptimal ? '✅ Good call' : '⚠️ Could be better'}
                  {r.chosenLabel ? <div>You chose: {r.chosenLabel}</div> : null}
                  {r.whatIf ? <div>What if: <i>{r.whatIf.label}</i>. {r.whatIf.why}</div> : null}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </main>
  )
}
