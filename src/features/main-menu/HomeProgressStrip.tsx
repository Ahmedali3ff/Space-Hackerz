// src/features/main-menu/HomeProgressStrip.tsx
// A short progress summary on the main menu: rank, campaign progress, a "continue" action and a link to Astro-AI.
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMissionProgressStore } from '@store/mission-progress-store'
import { MISSIONS } from '@data/missions/mission-definitions'
import { getLevelForXP, MAX_LEVEL } from '@data/levels/level-definitions'

export function HomeProgressStrip(): JSX.Element {
  const navigate = useNavigate()
  const getMissionStatus = useMissionProgressStore((s) => s.getMissionStatus)
  const totalXP = useMissionProgressStore((s) => s.totalXP) ?? 0
  const totalStars = useMissionProgressStore((s) => s.totalStars) ?? 0
  const currentMissionId = useMissionProgressStore((s) => s.currentMissionId)

  const completed = useMemo(() => MISSIONS.filter((m) => getMissionStatus(m.id) === 'completed').length, [getMissionStatus])
  const rank = getLevelForXP(totalXP)
  const next = MISSIONS.find((m) => m.id === currentMissionId && getMissionStatus(m.id) === 'active')
    ?? MISSIONS.find((m) => getMissionStatus(m.id) === 'active')

  const box: React.CSSProperties = {
    marginTop: '14px',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '8px 16px',
    padding: '10px 14px',
    borderRadius: '12px',
    border: '1px solid #d8edf1',
    background: 'rgba(241, 250, 252, 0.9)',
    color: '#405b68',
    fontSize: '13px',
  }
  const button: React.CSSProperties = {
    padding: '8px 13px',
    borderRadius: '999px',
    border: 'none',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.02em',
    cursor: 'pointer',
  }

  return (
    <div style={box} aria-label="Your progress">
      <span>
        <strong>Rank {rank.level}/{MAX_LEVEL}:</strong> {rank.title}
      </span>
      <span>
        <strong>{completed}/{MISSIONS.length}</strong> missions · <strong>{totalStars}</strong> stars
      </span>
      <span style={{ display: 'flex', gap: '8px', marginLeft: 'auto', flexWrap: 'wrap' }}>
        {next !== undefined ? (
          <button type="button" style={{ ...button, background: '#ef7650', color: '#fff' }} onClick={() => navigate(`/game/cinematic/${next.id}`)}>
            Continue: Level {next.number}
          </button>
        ) : (
          <button type="button" style={{ ...button, background: '#1fc8c0', color: '#fff' }} onClick={() => navigate('/campaign-map')}>
            Campaign map
          </button>
        )}
        <button type="button" style={{ ...button, background: 'transparent', color: '#0e7490', border: '1px solid #1fc8c0' }} onClick={() => navigate('/astro')}>
          Astro-AI centre
        </button>
      </span>
    </div>
  )
}
