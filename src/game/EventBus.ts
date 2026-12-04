// src/game/EventBus.ts
// Typed event emitter for React ↔ game communication.
//
// This used to be a Phaser.Events.EventEmitter, which dragged the whole Phaser
// engine (about 1.4 MB minified) into the app bundle through this single import,
// even though the 3D gameplay screen no longer runs a Phaser scene. The emitter
// below keeps the same API surface the game code uses — on, once, off,
// removeListener, removeAllListeners, emit — so callers did not change.

// Bivariance hack: callers type their payloads precisely (e.g. (d: { planetId: 'mars' | 'moon' }) => void),
// so the listener type has to accept narrower signatures than the emit side uses.
type Handler = { bivarianceHack(payload?: unknown): void }['bivarianceHack']

interface Listener {
  readonly handler: Handler
  readonly context: unknown
  readonly once: boolean
}

class TypedEventBus {
  private readonly listeners = new Map<string, Listener[]>()

  on(event: string, handler: Handler, context?: unknown): this {
    const list = this.listeners.get(event)
    if (list) list.push({ handler, context, once: false })
    else this.listeners.set(event, [{ handler, context, once: false }])
    return this
  }

  once(event: string, handler: Handler, context?: unknown): this {
    const list = this.listeners.get(event)
    if (list) list.push({ handler, context, once: true })
    else this.listeners.set(event, [{ handler, context, once: true }])
    return this
  }

  off(event: string, handler?: Handler, context?: unknown): this {
    const list = this.listeners.get(event)
    if (!list) return this
    if (!handler) {
      this.listeners.delete(event)
      return this
    }
    const kept = list.filter((l) => l.handler !== handler || (context !== undefined && l.context !== context))
    if (kept.length) this.listeners.set(event, kept)
    else this.listeners.delete(event)
    return this
  }

  /** Phaser-compatible alias: without a handler it drops every listener for the event. */
  removeListener(event: string, handler?: Handler, context?: unknown): this {
    return this.off(event, handler, context)
  }

  removeAllListeners(event?: string): this {
    if (event === undefined) this.listeners.clear()
    else this.listeners.delete(event)
    return this
  }

  emit(event: string, payload?: unknown): boolean {
    const list = this.listeners.get(event)
    if (!list || list.length === 0) return false
    // Copy first so a handler that unsubscribes during dispatch cannot skip its neighbours.
    for (const listener of [...list]) {
      if (listener.once) this.off(event, listener.handler, listener.context)
      listener.handler.call(listener.context, payload)
    }
    return true
  }

  listenerCount(event: string): number {
    return this.listeners.get(event)?.length ?? 0
  }
}

// Singleton EventBus
export const EventBus = new TypedEventBus()

// Events FROM React TO the game scene:
// 'resources-updated' — { oxygen: number, water: number, food: number, energy: number } (all 0–100%)
// 'event-triggered' — { id: string, title: string, severity: 'low'|'high' }
// 'event-resolved' — { id: string }
// 'day-advanced' — { day: number }
// 'fault-state' — { state: string }
// 'planet-set' — { planetId: 'moon'|'mars' }
// 'highlight-building' — { buildingId: string, actionId?: string }

// Events FROM the game scene TO React:
// 'player-interacted' — { buildingId: string }
// 'near-building' — { buildingId: string | null }
// 'scene-ready' — {}
// 'pause-requested' — {}
