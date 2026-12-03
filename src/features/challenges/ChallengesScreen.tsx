// src/features/challenges/ChallengesScreen.tsx
// Daily seeded challenge + chapter boss mission.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { missionStore } from '@store/mission-store'
import { useDailyChallengeStore } from '@store/daily-challenge-store'
import { useMissionProgressStore } from '@store/mission-progress-store'
import { getDailyChallenge, getDateKey, leaderboardForDate } from '@simulation/challenges/daily-challenge'
import { BOSS_STAGES, scoreBossRun } from '@simulation/challenges/boss-mission'

const card: React.CSSProperties = {
  background: 'rgba(15,23,42,0.85)', border: '1px solid #334155', borderRadius: 16,
  padding: 20, marginBottom: 20, color: '#e2e8f0',
}
const btn: React.CSSProperties = {
  background: '#1fc8c0', color: '#04202a', border: 0, borderRadius: 10,
  padding: '10px 16px', fontWeight: 700, cursor: 'pointer', margin: '6px 6px 0 0',
}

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
    <main style={{ minHeight: '100vh', background: '#020617', padding: 24 }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <button type="button" style={btn} onClick={() => navigate('/')}>← Back</button>
        <h1 style={{ color: '#fff' }}>Challenges</h1>

        <section style={card} aria-label="Daily challenge">
          <h2>📅 Daily challenge: {daily.title}</h2>
          <p>
            {daily.planetId === 'moon' ? 'Moon' : 'Mars'} · {daily.crewSize} crew ·{' '}
            {daily.missionDurationDays} days · same seed for everyone today ({dateKey})
          </p>
          <button type="button" style={btn} onClick={playDaily}>Play today&apos;s challenge</button>
          <h3>Today&apos;s leaderboard (this device)</h3>
          {todays.length === 0 ? <p>No scores yet. Be the first!</p> : (
            <ol>{todays.map((e, i) => <li key={`${e.name}-${i}`}>{e.name}: {e.score}</li>)}</ol>
          )}
        </section>

        <section style={card} aria-label="Boss mission">
          <h2>👾 Chapter boss: Red Dust Rising</h2>
          <p>Best so far: {bossBest} / {BOSS_STAGES.length * 2}{commanderName ? ` · Commander ${commanderName}` : ''}</p>
          {stage && (
            <div>
              <h3>{stage.title}</h3>
              <p>{stage.situation}</p>
              {stage.choices.map((c) => (
                <button key={c.id} type="button" style={{ ...btn, display: 'block', textAlign: 'left' }} onClick={() => pick(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
          )}
          {picks.length > 0 && (
            <ul>
              {picks.map((id, i) => {
                const s = BOSS_STAGES[i]!
                const c = s.choices.find((x) => x.id === id)!
                return <li key={s.id}><b>{s.title}:</b> {c.outcome} <i>{s.lesson}</i></li>
              })}
            </ul>
          )}
          {result && (
            <div role="status">
              <h3>
                {result.grade === 'defeated' ? '🏆 Boss defeated!' : result.grade === 'narrow' ? '😅 Narrow escape' : '💥 Mission failed'}
              </h3>
              <p>{result.points} / {result.maxPoints} points</p>
              <button type="button" style={btn} onClick={() => setPicks([])}>Try again</button>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
