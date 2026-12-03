// src/visuals/planet-theme.ts
// Per-planet look (and storm sky). Pure.
export type ThemePlanet = 'moon' | 'mars'

export interface PlanetTheme {
  readonly skyTop: string
  readonly skyBottom: string
  readonly dust: number // 0..1 dust haze opacity
  readonly shadowLength: 'long' | 'medium'
  readonly label: string
}

const CALM: Readonly<Record<ThemePlanet, PlanetTheme>> = {
  mars: { skyTop: '#7a3b22', skyBottom: '#c47a4a', dust: 0.18, shadowLength: 'medium', label: 'Mars: grey-orange dust' },
  moon: { skyTop: '#000000', skyBottom: '#2b2d33', dust: 0, shadowLength: 'long', label: 'Moon: grey with long shadows' },
}

const STORM: Readonly<Record<ThemePlanet, PlanetTheme>> = {
  mars: { skyTop: '#4a1f10', skyBottom: '#a0522d', dust: 0.55, shadowLength: 'medium', label: 'Mars: dust storm sky' },
  moon: { skyTop: '#0b0b12', skyBottom: '#3a3340', dust: 0.12, shadowLength: 'long', label: 'Moon: solar flare glow' },
}

const STORM_EVENT = /storm|flare/

export function isStormActive(activeEventIds: readonly string[]): boolean {
  return activeEventIds.some((id) => STORM_EVENT.test(id) && !/clears/.test(id))
}

export function getPlanetTheme(planet: ThemePlanet, stormActive: boolean): PlanetTheme {
  return stormActive ? STORM[planet] : CALM[planet]
}
