import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMissionStore } from '@store/mission-store'
import { useMissionProgressStore } from '@store/mission-progress-store'
import { HowToPlayModal } from './HowToPlayModal'
import { HomeProgressStrip } from './HomeProgressStrip'
import type { PlanetId } from '@simulation/types'
import './home.css'

const PLANETS: readonly { id: PlanetId; label: string; code: string }[] = [
  { id: 'mars', label: 'MARS', code: 'M-01' },
  { id: 'moon', label: 'LUNA', code: 'L-01' },
]

const FACTS: Record<PlanetId, readonly [string, string][]> = {
  mars: [
    ['MOONS', 'PHOBOS, DEIMOS'],
    ['RADIUS', '3,390 KM'],
    ['ORBITAL PERIOD', '687 DAYS'],
    ['GRAVITY', '3.71 M/S²'],
  ],
  moon: [
    ['MOONS', 'NONE'],
    ['RADIUS', '1,737 KM'],
    ['ORBITAL PERIOD', '27 DAYS'],
    ['GRAVITY', '1.62 M/S²'],
  ],
}

export function MainMenuScreen(): JSX.Element {
  const navigate = useNavigate()
  const selectedPlanetId = useMissionStore((state) => state.selectedPlanetId)
  const selectPlanet = useMissionStore((state) => state.selectPlanet)
  const setCrewSize = useMissionStore((state) => state.setCrewSize)
  const commanderName = useMissionProgressStore((state) => state.commanderName)
  const setCommanderName = useMissionProgressStore((state) => state.setCommanderName)
  const [name, setName] = useState(commanderName)
  const [showHowToPlay, setShowHowToPlay] = useState(false)
  const activePlanet: PlanetId = selectedPlanetId ?? 'mars'

  useEffect(() => {
    if (selectedPlanetId === null) selectPlanet('mars')
  }, [selectedPlanetId, selectPlanet])

  function beginMission(): void {
    const cleanName = name.trim()
    if (cleanName.length < 2) return
    setCommanderName(cleanName)
    if (selectedPlanetId === null) selectPlanet(activePlanet)
    setCrewSize(4)
    navigate('/campaign-map', { replace: true })
  }

  const planetLabel = activePlanet === 'mars' ? 'MARS' : 'LUNA'

  return (
    <main className="sh2-home">
      <header className="sh2-topbar">
        <span className="sh2-brand">
          <img src="/assets/icons/space-hackerz-mark.svg" alt="" aria-hidden="true" /> SPACE HACKERZ
        </span>
        <nav className="sh2-nav" aria-label="Main navigation">
          <button className="active" type="button">HOME</button>
          <button type="button" onClick={() => setShowHowToPlay(true)}>ABOUT US</button>
          <button type="button" onClick={() => navigate('/campaign-map')}>COLONIES</button>
          <button type="button" onClick={() => navigate('/select-planet')}>PLANETS</button>
          <button type="button" onClick={() => navigate('/learn')}>LEARN</button>
          <button type="button" onClick={() => navigate('/challenges')}>CHALLENGES</button>
          <button type="button" onClick={() => navigate('/settings')}>SETTINGS</button>
        </nav>
        <span className="sh2-signal"><i aria-hidden="true" /> SIGNAL 100%</span>
      </header>

      <section className="sh2-hero">
        <div className="sh2-stage">
          <div className="sh2-headline">
            <p className="sh2-kicker">EXPLORE THE {activePlanet === 'mars' ? 'RED PLANET' : 'MOON'}</p>
            <h1 className="sh2-title">{planetLabel}</h1>
            <p className="sh2-subtitle">THE NEXT FRONTIER IS WAITING</p>
          </div>

          <div className="sh2-side sh2-side--left">
            <dl className="sh2-facts">
              {FACTS[activePlanet].slice(0, 3).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="sh2-planet-wrap">
            <div className="sh2-glow" aria-hidden="true" />
            <div className={`sh2-planet ${activePlanet}`} role="img" aria-label={`${planetLabel} planet`}>
              <span className="sh2-crater c1" aria-hidden="true" />
              <span className="sh2-crater c2" aria-hidden="true" />
              <span className="sh2-crater c3" aria-hidden="true" />
            </div>
          </div>

          <div className="sh2-side sh2-side--right">
            <dl className="sh2-facts">
              {FACTS[activePlanet].slice(3).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div>
                <dt>MISSION WINDOW</dt>
                <dd>30 SOLS</dd>
              </div>
            </dl>
            <aside className="sh2-rail" aria-label="Planet selection">
              {PLANETS.map((planet) => (
                <button
                  key={planet.id}
                  type="button"
                  className={activePlanet === planet.id ? 'selected' : ''}
                  onClick={() => selectPlanet(planet.id)}
                  aria-label={`Select ${planet.label}`}
                  aria-pressed={activePlanet === planet.id}
                >
                  <span className={`dot ${planet.id}`} aria-hidden="true" />
                  <small>{planet.code}</small>
                </button>
              ))}
            </aside>
          </div>

          <div className="sh2-cta">
            <p className="sh2-cta-line">
              TOUCH DOWN ON {activePlanet === 'mars' ? 'MARS' : 'THE MOON'}:<br />
              <strong>YOUR HABITAT AWAITS YOUR COMMAND.</strong>
            </p>
            <div className="sh2-cta-body">
              <div className="sh2-cta-progress">
                <HomeProgressStrip />
              </div>
              <div className="sh2-cta-field">
                <label className="sh2-field" htmlFor="explorer-name">NAME OF EXPLORER</label>
                <input
                  id="explorer-name"
                  className="sh2-input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onKeyDown={(event) => { if (event.key === 'Enter') void beginMission() }}
                  placeholder="ENTER YOUR NAME"
                  maxLength={24}
                  autoComplete="name"
                />
                <button className="sh2-go" type="button" onClick={() => void beginMission()} disabled={name.trim().length < 2}>
                  LET’S DIVE <span aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <button className="sh2-help" type="button" onClick={() => setShowHowToPlay(true)} aria-label="Open mission brief">?</button>
      {showHowToPlay && <HowToPlayModal onClose={() => setShowHowToPlay(false)} />}
    </main>
  )
}
