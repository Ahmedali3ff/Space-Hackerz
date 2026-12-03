import { describe, it, expect } from 'vitest'
import { applyCrewTraits, hasRole } from '../../../../src/simulation/crew/traits'
import { getDefaultCrew } from '../../../../src/simulation/crew/default-crew'
import type { CrewManifest } from '../../../../src/simulation/crew/crew-types'

const ENGINEER: CrewManifest = [{ id: 'c1', name: 'Omar', role: 'engineer' }]
const MEDIC: CrewManifest = [{ id: 'c2', name: 'Salma', role: 'medic' }]

describe('crew traits', () => {
  it('default crew covers all four roles in order', () => {
    const crew = getDefaultCrew(4)
    expect(crew.map((m) => m.role)).toEqual(['engineer', 'medic', 'scientist', 'pilot'])
    expect(getDefaultCrew(0)).toHaveLength(1)
  })

  it('hasRole finds roles safely', () => {
    expect(hasRole(ENGINEER, 'engineer')).toBe(true)
    expect(hasRole(ENGINEER, 'medic')).toBe(false)
    expect(hasRole(undefined, 'engineer')).toBe(false)
  })

  it('engineer recovers part of a solar panel loss', () => {
    const adjusted = applyCrewTraits({ solarPanelAreaLoss_m2: 40 }, ENGINEER)
    expect(adjusted.solarPanelAreaLoss_m2).toBeCloseTo(30)
  })

  it('medic halves a radiation penalty', () => {
    const adjusted = applyCrewTraits({ radiationModifier: 0.8 }, MEDIC)
    expect(adjusted.radiationModifier).toBeCloseTo(0.4)
  })

  it('scientist boosts positive life-support effects only', () => {
    const scientist = getDefaultCrew(3)
    const boosted = applyCrewTraits({ lifeSupportEfficiencyModifier: 0.1 }, scientist)
    expect(boosted.lifeSupportEfficiencyModifier).toBeCloseTo(0.15)
    const negative = applyCrewTraits({ lifeSupportEfficiencyModifier: -0.1 }, scientist)
    expect(negative.lifeSupportEfficiencyModifier).toBeCloseTo(-0.1)
  })

  it('does nothing without a crew', () => {
    const c = { solarPanelAreaLoss_m2: 40 }
    expect(applyCrewTraits(c, undefined)).toBe(c)
    expect(applyCrewTraits(c, [])).toBe(c)
  })
})
