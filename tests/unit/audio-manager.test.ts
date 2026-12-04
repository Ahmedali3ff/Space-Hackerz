import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function makeNode(extra: Record<string, unknown> = {}) {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn() })
  return { connect: vi.fn(), start: vi.fn(), stop: vi.fn(), frequency: param(), detune: param(), gain: param(), Q: param(), type: '', ...extra }
}

describe('AudioManager ambient music', () => {
  let oscillators: ReturnType<typeof makeNode>[]
  beforeEach(() => {
    vi.useFakeTimers()
    oscillators = []
    class FakeCtx {
      currentTime = 0
      destination = {}
      createOscillator() { const n = makeNode(); oscillators.push(n); return n }
      createGain() { return makeNode() }
      createBiquadFilter() { return makeNode() }
    }
    ;(globalThis as unknown as { AudioContext: unknown }).AudioContext = FakeCtx
    ;(window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx
    vi.resetModules()
  })
  afterEach(() => { vi.useRealTimers() })

  it('starts a pad plus LFO once and ignores a second call', async () => {
    const { getAudioManager } = await import('@/services/audio-manager')
    const audio = getAudioManager()
    audio.playMusic('gameplay_mars')
    const count = oscillators.length
    expect(count).toBe(7) // LFO + 3 chord notes x 2 detuned voices
    audio.playMusic('gameplay_mars')
    expect(oscillators.length).toBe(count)
    audio.stopMusic()
  })

  it('changes chord and plays bells over time, then stops cleanly', async () => {
    const { getAudioManager } = await import('@/services/audio-manager')
    const audio = getAudioManager()
    vi.spyOn(Math, 'random').mockReturnValue(0.1)
    audio.playMusic('gameplay_moon')
    const before = oscillators.length
    vi.advanceTimersByTime(10000)
    expect(oscillators.length).toBeGreaterThan(before) // bell notes were created
    audio.stopMusic()
    const afterStop = oscillators.length
    vi.advanceTimersByTime(20000)
    expect(oscillators.length).toBe(afterStop) // timers cleared
  })

  it('muting stops the music and blocks restart', async () => {
    const { getAudioManager } = await import('@/services/audio-manager')
    const audio = getAudioManager()
    audio.playMusic('menu')
    audio.setMuted(true)
    const n = oscillators.length
    audio.playMusic('menu')
    expect(oscillators.length).toBe(n)
    expect(audio.isMuted()).toBe(true)
  })
})
