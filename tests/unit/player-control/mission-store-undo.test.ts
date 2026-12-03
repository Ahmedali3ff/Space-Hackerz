import { describe, it, expect, beforeEach } from 'vitest'
import { missionStore, INITIAL_MISSION_STATE } from '../../../src/store/mission-store'
import type { SimulationState } from '../../../src/simulation/types'

const UNDO_STATE: SimulationState = {
  missionDay: 2,
  planetId: 'moon',
  crewSize: 4,
  baseConfig: {
    solarPanelArea_m2: 60,
    batteryCapacity_kWh: 200,
    agricultureArea_m2: 12,
    shieldingLevel: 'medium',
    lifeSupportEfficiency: 1,
  },
  resources: { oxygen_kg: 90, water_kg: 280, food_kg: 170, energy_kWh: 150, cumulativeRadiation_mSv: 1 },
  seed: 1,
  activeEventIds: [],
  faultStates: [],
  outcome: 'ongoing',
}

describe('missionStore.applyUndo', () => {
  beforeEach(() => {
    missionStore.setState({ ...INITIAL_MISSION_STATE })
  })

  it('restores the snapshot and drops newer history and log entries', () => {
    missionStore.setState({
      currentResources: { oxygen_kg: 80, water_kg: 270, food_kg: 160, energy_kWh: 140, cumulativeRadiation_mSv: 2 },
      currentMissionDay: 3,
      resourceHistory: [
        { missionDay: 1, oxygen_kg: 95, water_kg: 290, food_kg: 175, energy_kWh: 155, cumulativeRadiation_mSv: 0.5 },
        { missionDay: 2, oxygen_kg: 90, water_kg: 280, food_kg: 170, energy_kWh: 150, cumulativeRadiation_mSv: 1 },
        { missionDay: 3, oxygen_kg: 80, water_kg: 270, food_kg: 160, energy_kWh: 140, cumulativeRadiation_mSv: 2 },
      ],
      decisionLog: [
        { missionDay: 1, action: { type: 'ADVANCE_DAY' }, resultSummary: 'ok', wasOptimal: true },
        { missionDay: 2, action: { type: 'ADVANCE_DAY' }, resultSummary: 'ok', wasOptimal: true },
        { missionDay: 3, action: { type: 'EMERGENCY_RATION' }, resultSummary: 'ration', wasOptimal: false },
      ],
    })

    missionStore.getState().applyUndo(UNDO_STATE)

    const state = missionStore.getState()
    expect(state.currentMissionDay).toBe(2)
    expect(state.currentResources).toEqual(UNDO_STATE.resources)
    expect(state.resourceHistory.map((p) => p.missionDay)).toEqual([1, 2])
    expect(state.decisionLog.map((e) => e.missionDay)).toEqual([1, 2])
    expect(state.missionOutcome).toBe('ongoing')
  })
})
