// Every crisis event must be playable: real choices, one optimal option, valid consequences, and registered.
import { describe, it, expect } from 'vitest'
import { CRISIS_EVENTS } from '@simulation/events/crisis-events'
import { LUNAR_EVENTS } from '@simulation/events/lunar-events'
import { MARTIAN_EVENTS } from '@simulation/events/martian-events'
import { getEventDefinition, getEventsForPlanet } from '@/features/events/event-registry'

const ALLOWED_CONSEQUENCE_KEYS = new Set([
  'lifeSupportEfficiencyModifier', 'solarFactorModifier', 'radiationModifier', 'solarPanelAreaLoss_m2', 'durationDays',
])

describe('crisis events', () => {
  it('adds six events, three per planet', () => {
    expect(CRISIS_EVENTS).toHaveLength(6)
    expect(CRISIS_EVENTS.filter((e) => e.planetId === 'moon')).toHaveLength(3)
    expect(CRISIS_EVENTS.filter((e) => e.planetId === 'mars')).toHaveLength(3)
  })

  it('has unique ids that do not clash with existing events', () => {
    const ids = [...LUNAR_EVENTS, ...MARTIAN_EVENTS, ...CRISIS_EVENTS].map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const event of CRISIS_EVENTS) {
    describe(event.id, () => {
      it('offers at least two choices, exactly one of them optimal', () => {
        expect(event.choices.length).toBeGreaterThanOrEqual(2)
        expect(event.choices.filter((c) => c.isOptimal)).toHaveLength(1)
      })

      it('uses only consequence fields the engine understands', () => {
        for (const choice of event.choices) {
          for (const key of Object.keys(choice.consequence)) expect(ALLOWED_CONSEQUENCE_KEYS.has(key), key).toBe(true)
        }
      })

      it('has a sensible trigger', () => {
        expect(event.triggerCondition.probability).toBeGreaterThan(0)
        expect(event.triggerCondition.probability).toBeLessThanOrEqual(1)
        expect(event.triggerCondition.maxOccurrences).toBeGreaterThanOrEqual(1)
      })

      it('is written for young readers (short description)', () => {
        expect(event.description.length).toBeLessThanOrEqual(320)
      })

      it('can be found by the registry and listed for its planet', () => {
        expect(getEventDefinition(event.id)?.id).toBe(event.id)
        expect(getEventsForPlanet(event.planetId).some((e) => e.id === event.id)).toBe(true)
      })
    })
  }
})
