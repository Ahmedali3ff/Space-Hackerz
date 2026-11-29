// Quick actions are built from simulation facts only.
import { describe, it, expect } from 'vitest'
import { runQuickAction, QUICK_ACTIONS } from '@/ai/assistant/quick-actions'
import type { SimulationContext } from '@/ai/simulation-context'
import type { DecisionLogEntry } from '@simulation/types'

function ctx(o: Partial<SimulationContext> & { levels?: Partial<SimulationContext['resourceLevels']> } = {}): SimulationContext {
  const { levels, ...rest } = o
  return {
    planetId: 'mars', planetDisplayName: 'Mars', missionDay: 9, timeUnitLabel: 'Sol', crewSize: 4,
    resourceLevels: { oxygenPercent: 85, waterPercent: 85, foodPercent: 85, energyPercent: 85, radiationDose_mSv: 4, ...levels },
    activeEventIds: [], faultStates: [], lastStepExplanations: [], outcome: 'ongoing', ...rest,
  }
}

describe('quick actions', () => {
  it('offers the five actions in the spec', () => {
    expect(QUICK_ACTIONS.map((a) => a.id)).toEqual(['analyze', 'resources', 'errors', 'predict', 'explain'])
  })

  it('reports each resource with its real percentage', () => {
    const r = runQuickAction('resources', ctx({ levels: { waterPercent: 12 } }), [])
    expect(r.lines.find((l) => l.startsWith('Water'))).toBe('Water: 12% (low)')
  })

  it('says so when there are no errors', () => {
    expect(runQuickAction('errors', ctx(), []).lines[0]).toMatch(/No issues detected/)
  })

  it('counts errors from the decision log', () => {
    const log: DecisionLogEntry[] = [{ missionDay: 2, action: { type: 'EMERGENCY_RATION' }, resultSummary: 'Food low.', wasOptimal: false }]
    expect(runQuickAction('errors', ctx(), log).lines[0]).toMatch(/1 items/)
  })

  it('does not invent a forecast for prediction', () => {
    expect(runQuickAction('predict', ctx(), []).lines[0]).toMatch(/Not enough simulation history/)
  })

  it('explains the system most at risk right now', () => {
    const r = runQuickAction('explain', ctx({ levels: { energyPercent: 3 } }), [])
    expect(r.title).toMatch(/^Energy/)
  })

  it('analysis is critical when an engine fault is active', () => {
    const r = runQuickAction('analyze', ctx({ faultStates: ['OXYGEN_DEPLETED'], levels: { oxygenPercent: 0 } }), [])
    expect(r.lines[0]).toMatch(/Overall status: critical/)
  })
})
