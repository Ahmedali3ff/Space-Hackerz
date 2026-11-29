// Saved Astro-AI conversation: malformed saves are dropped, entries keep their mission day.
import { describe, it, expect } from 'vitest'
import { parseSession } from '@/features/mission-control/astro-session'

describe('parseSession', () => {
  it('returns an empty conversation for anything that is not a list', () => {
    expect(parseSession(null)).toEqual([])
    expect(parseSession({ kind: 'hint' })).toEqual([])
  })

  it('keeps valid quick and hint entries', () => {
    const quick = { kind: 'quick', day: 3, response: { action: 'analyze', title: 'Mission analysis', lines: ['ok'] } }
    const hint = { kind: 'hint', day: 3, response: { explanation: 'Keep oxygen up.' } }
    expect(parseSession([quick, hint])).toEqual([quick, hint])
  })

  it('drops entries without a day, with an unknown kind, or with a broken response', () => {
    const parsed = parseSession([
      { kind: 'quick', response: { title: 't', lines: [] } },
      { kind: 'other', day: 1, response: {} },
      { kind: 'quick', day: 2, response: { title: 1, lines: 'x' } },
      { kind: 'quick', day: 4, response: { title: 'ok', lines: [] } },
    ])
    expect(parsed.map((e) => e.day)).toEqual([4])
  })
})
