// src/features/game/PlanetSkyOverlay.tsx
// Atmosphere tint over the 3D view: planet colours and a storm sky.
import { getPlanetTheme, isStormActive, type ThemePlanet } from '@/visuals/planet-theme'

interface Props { readonly planetId: ThemePlanet; readonly activeEventIds: readonly string[] }

export function PlanetSkyOverlay({ planetId, activeEventIds }: Props): JSX.Element {
  const storm = isStormActive(activeEventIds)
  const theme = getPlanetTheme(planetId, storm)
  return (
    <>
      <div
        aria-hidden="true"
        data-testid="planet-sky"
        style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          background: `linear-gradient(180deg, ${theme.skyTop} 0%, transparent 45%, ${theme.skyBottom} 100%)`,
          opacity: 0.35 + theme.dust * 0.8, mixBlendMode: 'soft-light', transition: 'opacity 1.5s',
        }}
      />
      {storm && (
        <div
          role="status"
          style={{
            position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 25,
            background: 'rgba(120,53,15,0.92)', color: '#fff', padding: '6px 14px', borderRadius: 999, fontSize: 13,
          }}
        >
          🌪️ {planetId === 'mars' ? 'Dust storm' : 'Solar flare'} in progress
        </div>
      )}
    </>
  )
}
