import { describe, expect, it, vi } from 'vitest'
import { EventBus } from '@/game/EventBus'

describe('EventBus', () => {
  it('delivers a payload to every listener of an event', () => {
    const a = vi.fn()
    const b = vi.fn()
    EventBus.on('resources-updated', a)
    EventBus.on('resources-updated', b)
    EventBus.emit('resources-updated', { oxygen: 40 })
    expect(a).toHaveBeenCalledWith({ oxygen: 40 })
    expect(b).toHaveBeenCalledWith({ oxygen: 40 })
    EventBus.removeAllListeners('resources-updated')
  })

  it('stops delivering after off() and after removeListener()', () => {
    const handler = vi.fn()
    EventBus.on('day-advanced', handler)
    EventBus.off('day-advanced', handler)
    EventBus.emit('day-advanced', { day: 2 })
    expect(handler).not.toHaveBeenCalled()

    EventBus.on('day-advanced', handler)
    EventBus.removeListener('day-advanced')
    EventBus.emit('day-advanced', { day: 3 })
    expect(handler).not.toHaveBeenCalled()
  })

  it('fires once() listeners a single time', () => {
    const handler = vi.fn()
    EventBus.once('scene-ready', handler)
    EventBus.emit('scene-ready', {})
    EventBus.emit('scene-ready', {})
    expect(handler).toHaveBeenCalledTimes(1)
    expect(EventBus.listenerCount('scene-ready')).toBe(0)
  })

  it('binds the context passed to on()', () => {
    const context = { seen: null as unknown }
    EventBus.on('fault-state', function (this: typeof context, payload: unknown) { this.seen = payload }, context)
    EventBus.emit('fault-state', { state: 'critical' })
    expect(context.seen).toEqual({ state: 'critical' })
    EventBus.removeAllListeners('fault-state')
  })

  it('keeps dispatching to other listeners when one unsubscribes during emit', () => {
    const first = vi.fn(() => { EventBus.off('pause-requested', first) })
    const second = vi.fn()
    EventBus.on('pause-requested', first)
    EventBus.on('pause-requested', second)
    EventBus.emit('pause-requested', {})
    expect(second).toHaveBeenCalledTimes(1)
    EventBus.removeAllListeners('pause-requested')
  })

  it('returns false when nothing is listening', () => {
    expect(EventBus.emit('nobody-listens', {})).toBe(false)
  })
})
