import { describe, it, expect } from 'vitest'
import { buildReplay } from '@/education/replay'
import { SCIENCE_CARDS, getScienceCard } from '@/education/science-cards'
import { countMistakes, mergeMistakes, recommendTraining, EMPTY_MISTAKES } from '@/education/training'
import { addPoint, removePoint, applyLoadout, loadoutPointsUsed, EMPTY_LOADOUT, LOADOUT_BUDGET } from '@/education/loadout'
import { LUNAR_EVENTS } from '@simulation/events/lunar-events'
import type { DecisionLogEntry } from '@simulation/types'

const ev = LUNAR_EVENTS[0]!
const best = ev.choices.find((c) => c.isOptimal)!
const bad = ev.choices.find((c) => !c.isOptimal)!
const mk = (choiceId: string, wasOptimal: boolean, day = 1): DecisionLogEntry => ({
  missionDay: day, action: { type: 'RESOLVE_EVENT', eventId: ev.id, choiceId }, resultSummary: 'x', wasOptimal,
})

describe('replay', () => {
  it('shows a what-if only for suboptimal event choices', () => {
    const r = buildReplay([mk(bad.id, false), mk(best.id, true, 2), { missionDay: 3, action: { type: 'ADVANCE_DAY' }, resultSummary: 'ok', wasOptimal: true }])
    expect(r[0]!.whatIf?.label).toBe(best.label)
    expect(r[0]!.chosenLabel).toBe(bad.label)
    expect(r[1]!.whatIf).toBeNull()
    expect(r[2]!.kind).toBe('day')
  })
})

describe('science cards', () => {
  it('covers every resource with a source', () => {
    for (const t of ['oxygen', 'water', 'food', 'energy'] as const) {
      expect(getScienceCard(t).source.length).toBeGreaterThan(0)
    }
    expect(SCIENCE_CARDS).toHaveLength(4)
  })
})

describe('training', () => {
  it('counts only suboptimal event decisions and recommends after 2', () => {
    const one = countMistakes([mk(bad.id, false), mk(best.id, true)])
    const total = ev.affectedSystems.length
    expect(Object.values(one).reduce((a, b) => a + b, 0)).toBe(total)
    expect(recommendTraining(one)).toBeNull()
    const two = mergeMistakes(one, one)
    const rec = recommendTraining(two)
    expect(rec?.mistakes).toBe(2)
    expect(rec?.tip.length).toBeGreaterThan(10)
    expect(recommendTraining(EMPTY_MISTAKES)).toBeNull()
  })
})

describe('loadout', () => {
  it('respects the budget and scales resources', () => {
    let l = EMPTY_LOADOUT
    for (let i = 0; i < 10; i++) l = addPoint(l, 'oxygen')
    expect(loadoutPointsUsed(l)).toBe(LOADOUT_BUDGET)
    expect(removePoint(EMPTY_LOADOUT, 'water')).toBe(EMPTY_LOADOUT)
    const out = applyLoadout({ oxygen_kg: 100, water_kg: 100, food_kg: 100, energy_kWh: 100, cumulativeRadiation_mSv: 5 }, { ...EMPTY_LOADOUT, oxygen: 2, energy: 1 })
    expect(out.oxygen_kg).toBeCloseTo(120)
    expect(out.energy_kWh).toBeCloseTo(110)
    expect(out.water_kg).toBe(100)
    expect(out.cumulativeRadiation_mSv).toBe(5)
  })
})
