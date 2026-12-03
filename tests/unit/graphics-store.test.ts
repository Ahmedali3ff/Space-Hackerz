import { describe, it, expect } from 'vitest'
import { useGraphicsStore } from '@store/graphics-store'

describe('graphics store', () => {
  it('defaults to medium and changes quality', () => {
    expect(useGraphicsStore.getState().quality).toBe('medium')
    useGraphicsStore.getState().setQuality('high')
    expect(useGraphicsStore.getState().quality).toBe('high')
    useGraphicsStore.getState().setQuality('medium')
  })
})
