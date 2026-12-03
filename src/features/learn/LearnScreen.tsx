// src/features/learn/LearnScreen.tsx
// Education hub: pre-launch loadout, personalised training, last-mission replay.
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Wind, Drop, ForkKnife, Lightning, type Icon } from '@phosphor-icons/react'
import { useLearningStore } from '@store/learning-store'
import { useMissionStore } from '@store/mission-store'
import { addPoint, removePoint, loadoutPointsUsed, LOADOUT_BUDGET, LOADOUT_BONUS_PER_POINT } from '@/education/loadout'
import { recommendTraining } from '@/education/training'
import { buildReplay } from '@/education/replay'
import type { ResourceType } from '@simulation/types'

const ITEMS: readonly { topic: ResourceType; Icon: Icon; label: string }[] = [
  { topic: 'oxygen', Icon: Wind, label: 'Oxygen tanks' },
  { topic: 'water', Icon: Drop, label: 'Water reserves' },
  { topic: 'food', Icon: ForkKnife, label: 'Food packs' },
  { topic: 'energy', Icon: Lightning, label: 'Spare batteries' },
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
    <main className="sh-settings-page">
      <section className="sh-settings-card sh-page-card">
        <div className="sh-settings-header">
          <span className="sh-settings-icon"><GraduationCap size={28} weight="fill" aria-hidden="true" /></span>
          <h1>Learn</h1>
          <p>Prepare, practise and review your missions</p>
        </div>

        <div className="sh-settings-section" aria-label="Pre-launch loadout">
          <span className="sh-settings-label">Pre-launch loadout</span>
          <p>Spend {LOADOUT_BUDGET} points on extra supplies. Each point adds {LOADOUT_BONUS_PER_POINT * 100}% to that starting resource. Used: <b>{used} / {LOADOUT_BUDGET}</b></p>
          {ITEMS.map(({ topic, Icon: ItemIcon, label }) => (
            <div key={topic} className="sh-settings-row">
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ItemIcon size={18} weight="fill" color="#43b8b8" aria-hidden="true" /> {label}</strong>
              <div className="sh-stepper">
                <button type="button" aria-label={`Remove ${label}`} onClick={() => setLoadout(removePoint(loadout, topic))}>−</button>
                <b>+{loadout[topic] * LOADOUT_BONUS_PER_POINT * 100}%</b>
                <button type="button" aria-label={`Add ${label}`} disabled={used >= LOADOUT_BUDGET} onClick={() => setLoadout(addPoint(loadout, topic))}>+</button>
              </div>
            </div>
          ))}
        </div>

        <div className="sh-settings-section" aria-label="Personalised training">
          <span className="sh-settings-label">Your training</span>
          {training === null ? (
            <p>No repeated mistakes yet. Keep playing and we&apos;ll spot what to practise.</p>
          ) : (
            <>
              <p><b>Practise: {training.topic}</b> (missed {training.mistakes} times)</p>
              <p>{training.tip}</p>
              <div><button type="button" className="sh-pill-btn alt" onClick={resetMistakes}>Reset training</button></div>
            </>
          )}
        </div>

        <div className="sh-settings-section" aria-label="Mission replay">
          <span className="sh-settings-label">Last mission replay</span>
          {replay.length === 0 ? <p>Finish a mission to see its replay here.</p> : (
            <ol>
              {replay.map((r, i) => (
                <li key={`${r.day}-${i}`} style={{ margin: '8px 0' }}>
                  <b>Day {r.day}: {r.title}</b> <em>{r.wasOptimal ? 'Good call' : 'Could be better'}</em>
                  {r.chosenLabel ? <div>You chose: {r.chosenLabel}</div> : null}
                  {r.whatIf ? <div>What if: <i>{r.whatIf.label}</i>. {r.whatIf.why}</div> : null}
                </li>
              ))}
            </ol>
          )}
        </div>
        <button type="button" className="sh-settings-back" onClick={() => navigate('/')}>Back</button>
      </section>
    </main>
  )
}
