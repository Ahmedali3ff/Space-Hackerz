// src/features/challenges/ChallengesScreen.tsx
// Daily seeded challenge + chapter boss mission.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trophy } from '@phosphor-icons/react'
import { missionStore } from '@store/mission-store'
import { useDailyChallengeStore } from '@store/daily-challenge-store'
import { useMissionProgressStore } from '@store/mission-progress-store'
import { getDailyChallenge, getDateKey, leaderboardForDate } from '@simulation/challenges/daily-challenge'
import { BOSS_STAGES, scoreBossRun } from '@simulation/challenges/boss-mission'

export function ChallengesScreen(): JSX.Element {
  const navigate = useNavigate()
  const dateKey = getDateKey(new Date())
  const daily = getDailyChallenge(dateKey)
  const leaderboard = useDailyChallengeStore((s) => s.leaderboard)
  const bossBest = useDailyChallengeStore((s) => s.bossBest)
  const startDaily = useDailyChallengeStore((s) => s.startDaily)
  const recordBoss = useDailyChallengeStore((s) => s.recordBoss)
  const commanderName = useMissionProgressStore((s) => s.commanderName)
  const [picks, setPicks] = useState<readonly string[]>([])
  const todays = leaderboardForDate(leaderboard, dateKey)
  const stage = BOSS_STAGES[picks.length]
  const finished = picks.length === BOSS_STAGES.length
  const result = finished ? scoreBossRun(picks) : null

  function playDaily(): void {
    const s = missionStore.getState()
    s.selectPlanet(daily.planetId)
    s.setCrewSize(daily.crewSize)
    s.setMissionDuration(daily.missionDurationDays)
    startDaily(daily.seed, dateKey)
    navigate('/configure-base')
  }

  function pick(id: string): void {
    const next = [...picks, id]
    setPicks(next)
    if (next.length === BOSS_STAGES.length) recordBoss(scoreBossRun(next).points)
  }

  return (
    <main className="sh-settings-page">
      <section className="sh-settings-card sh-page-card">
        <div className="sh-settings-header">
          <span className="sh-settings-icon"><Trophy size={28} weight="fill" aria-hidden="true" /></span>
          <h1>Challenges</h1>
          <p>Daily missions and the chapter boss</p>
        </div>

        <div className="sh-settings-section" aria-label="Daily challenge">
          <span className="sh-settings-label">Daily challenge</span>
          <h2>{daily.title}</h2>
          <p>
            {daily.planetId === 'moon' ? 'Moon' : 'Mars'} · {daily.crewSize} crew · {daily.missionDurationDays} days.
            Same seed for everyone today ({dateKey}).
          </p>
          <div><button type="button" className="sh-pill-btn" onClick={playDaily}>Play today&apos;s challenge</button></div>
          <span className="sh-settings-label">Today&apos;s leaderboard (this device)</span>
          {todays.length === 0 ? <p>No scores yet. Be the first!</p> : (
            <ol>{todays.map((e, i) => <li key={`${e.name}-${i}`}>{e.name}: <b>{e.score}</b></li>)}</ol>
          )}
        </div>

        <div className="sh-settings-section" aria-label="Boss mission">
          <span className="sh-settings-label">Chapter boss</span>
          <h2>Red Dust Rising</h2>
          <p>Best so far: <b>{bossBest} / {BOSS_STAGES.length * 2}</b>{commanderName ? ` · Commander ${commanderName}` : ''}</p>
          {stage && (
            <div>
              <h2>{stage.title}</h2>
              <p>{stage.situation}</p>
              {stage.choices.map((c) => (
                <button key={c.id} type="button" className="sh-choice-btn" onClick={() => pick(c.id)}>{c.label}</button>
              ))}
            </div>
          )}
          {picks.length > 0 && (
            <ul>
              {picks.map((id, i) => {
                const st = BOSS_STAGES[i]!
                const c = st.choices.find((x) => x.id === id)!
                return <li key={st.id}><b>{st.title}:</b> {c.outcome} <i>{st.lesson}</i></li>
              })}
            </ul>
          )}
          {result && (
            <div role="status">
              <h2>{result.grade === 'defeated' ? 'Boss defeated!' : result.grade === 'narrow' ? 'Narrow escape' : 'Mission failed'}</h2>
              <p>{result.points} / {result.maxPoints} points</p>
              <button type="button" className="sh-pill-btn alt" onClick={() => setPicks([])}>Try again</button>
            </div>
          )}
        </div>
        <button type="button" className="sh-settings-back" onClick={() => navigate('/')}>Back</button>
      </section>
    </main>
  )
}
