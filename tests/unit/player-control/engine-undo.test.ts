import { describe, it, expect } from 'vitest'
import { SimulationEngine } from '../../../src/simulation/core/simulation-engine'
import type { SimulationEngineConfig } from '../../../src/simulation/types'

const CONFIG: SimulationEngineConfig = {
  planetId: 'moon',
  crewSize: 4,
  baseConfig: {
    solarPanelArea_m2: 200,
    batteryCapacity_kWh: 2000,
    agricultureArea_m2: 30,
    shieldingLevel: 'high',
    lifeSupportEfficiency: 1.0,
  },
  seed: 42,
  initialResources: {
    oxygen_kg: 1000,
    water_kg: 1000,
    food_kg: 1000,
    energy_kWh: 1500,
    cumulativeRadiation_mSv: 0,
  },
}

describe('SimulationEngine undoLastStep', () => {
  it('returns false when there is nothing to undo', () => {
    const engine = new SimulationEngine(CONFIG)
    expect(engine.undoLastStep()).toBe(false)
  })

  it('restores state and decision log after an advance', () => {
    const engine = new SimulationEngine(CONFIG)
    const before = engine.getState()

    const result = engine.step({ type: 'ADVANCE_DAY' })
    expect(result.success).toBe(true)
    expect(engine.getState().missionDay).toBe(before.missionDay + 1)
    expect(engine.getDecisionLog()).toHaveLength(1)

    expect(engine.undoLastStep()).toBe(true)

    const restored = engine.getState()
    expect(restored).toEqual(before)
    expect(engine.getDecisionLog()).toHaveLength(0)
  })

  it('is single-level: a second undo without a new step fails', () => {
    const engine = new SimulationEngine(CONFIG)
    engine.step({ type: 'ADVANCE_DAY' })
    expect(engine.undoLastStep()).toBe(true)
    expect(engine.undoLastStep()).toBe(false)
  })

  it('only undoes the most recent step', () => {
    const engine = new SimulationEngine(CONFIG)
    engine.step({ type: 'ADVANCE_DAY' })
    const afterDay1 = engine.getState()
    engine.step({ type: 'ADVANCE_DAY' })

    expect(engine.undoLastStep()).toBe(true)
    expect(engine.getState()).toEqual(afterDay1)
    expect(engine.getDecisionLog()).toHaveLength(1)
  })

  it('restores the PRNG position so replaying produces the identical result', () => {
    const engine = new SimulationEngine(CONFIG)
    engine.step({ type: 'ADVANCE_DAY' })
    const firstResult = engine.step({ type: 'ADVANCE_DAY' })
    expect(firstResult.success).toBe(true)

    expect(engine.undoLastStep()).toBe(true)
    const replayResult = engine.step({ type: 'ADVANCE_DAY' })
    expect(replayResult.success).toBe(true)

    if (firstResult.success && replayResult.success) {
      expect(replayResult.value.nextState).toEqual(firstResult.value.nextState)
      expect(replayResult.value.triggeredEventIds).toEqual(firstResult.value.triggeredEventIds)
    }
  })

  it('restores the mission score counters', () => {
    const engine = new SimulationEngine(CONFIG)
    engine.step({ type: 'ADVANCE_DAY' })
    const scoreAfterOne = engine.getMissionScore()
    engine.step({ type: 'ADVANCE_DAY' })
    expect(engine.undoLastStep()).toBe(true)
    expect(engine.getMissionScore()).toEqual(scoreAfterOne)
  })
})
