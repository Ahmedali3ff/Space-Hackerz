// src/player-control/game-speed.ts
// Game speed controls how fast the real-time mission clock runs.
// Pure helpers — NO React, Zustand, or Phaser imports.

export type GameSpeed = 1 | 2

export const GAME_SPEEDS: readonly GameSpeed[] = [1, 2]

export const DEFAULT_GAME_SPEED: GameSpeed = 1

export function isGameSpeed(value: unknown): value is GameSpeed {
  return value === 1 || value === 2
}

/**
 * Returns the interval (ms) between mission-timer ticks for the current
 * speed, or null when the clock should not tick at all (game paused, or the
 * player is in a planning phase where the timer is frozen).
 *
 * 1x → one timer second per real second (1000 ms).
 * 2x → two timer seconds per real second (500 ms).
 */
export function getTimerTickIntervalMs(
  speed: GameSpeed,
  options: { readonly paused: boolean; readonly planning: boolean },
): number | null {
  if (options.paused || options.planning) return null
  return 1000 / speed
}
