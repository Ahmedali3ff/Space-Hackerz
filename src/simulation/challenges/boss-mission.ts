// src/simulation/challenges/boss-mission.ts
// Chapter boss mission: three escalating stages, each a hard choice with a
// real-science lesson. Pure — NO React/Zustand imports.

export interface BossChoice {
  readonly id: string
  readonly label: string
  /** 0 (bad), 1 (okay), 2 (best). */
  readonly quality: 0 | 1 | 2
  readonly outcome: string
}

export interface BossStage {
  readonly id: string
  readonly title: string
  readonly situation: string
  readonly lesson: string
  readonly choices: readonly BossChoice[]
}

export const BOSS_STAGES: readonly BossStage[] = [
  {
    id: 'boss-1-storm',
    title: 'Stage 1: Global Dust Storm',
    situation: 'A planet-wide dust storm cuts solar power by 70% for two weeks.',
    lesson: 'Dust blocks sunlight, so solar-powered bases must cut non-essential loads and use stored energy first.',
    choices: [
      { id: 'a', label: 'Shut down non-essential systems and ration batteries', quality: 2, outcome: 'Batteries last the whole storm.' },
      { id: 'b', label: 'Keep everything on and hope the storm ends early', quality: 0, outcome: 'Batteries run flat on day 9.' },
      { id: 'c', label: 'Run only life support and greenhouse lights at half power', quality: 1, outcome: 'You survive, but crops slow down.' },
    ],
  },
  {
    id: 'boss-2-breach',
    title: 'Stage 2: Hull Breach',
    situation: 'A micrometeoroid punctures the hab wall. Air is leaking.',
    lesson: 'Seal the smallest section first: isolating a compartment saves more air than patching while everything vents.',
    choices: [
      { id: 'a', label: 'Seal the compartment, then patch the hole', quality: 2, outcome: 'Air loss stops within minutes.' },
      { id: 'b', label: 'Patch the hole while the door stays open', quality: 1, outcome: 'The patch holds, but you lose a lot of oxygen.' },
      { id: 'c', label: 'Ignore it and finish the experiment first', quality: 0, outcome: 'Oxygen drops to a dangerous level.' },
    ],
  },
  {
    id: 'boss-3-flare',
    title: 'Stage 3: Solar Flare',
    situation: 'A flare warning arrives with 20 minutes to spare. The crew is spread across the base.',
    lesson: 'Radiation is blocked by mass. Water tanks and regolith-covered rooms make the best storm shelters.',
    choices: [
      { id: 'a', label: 'Gather the crew in the water-shielded core room', quality: 2, outcome: 'Everyone takes a minimal dose.' },
      { id: 'b', label: 'Everyone stays at their station', quality: 0, outcome: 'The crew takes a high radiation dose.' },
      { id: 'c', label: 'Move to the sleeping quarters', quality: 1, outcome: 'Some shielding, but not the best.' },
    ],
  },
]

export type BossGrade = 'defeated' | 'narrow' | 'failed'

export interface BossResult {
  readonly points: number
  readonly maxPoints: number
  readonly grade: BossGrade
  readonly stagesPerfect: number
}

/** Scores the picked choice ids (stage order). Unknown picks count as 0. */
export function scoreBossRun(picks: readonly string[]): BossResult {
  let points = 0
  let stagesPerfect = 0
  BOSS_STAGES.forEach((stage, index) => {
    const choice = stage.choices.find((c) => c.id === picks[index])
    const quality = choice?.quality ?? 0
    points += quality
    if (quality === 2) stagesPerfect += 1
  })
  const maxPoints = BOSS_STAGES.length * 2
  const grade: BossGrade = points >= maxPoints - 1 ? 'defeated' : points >= 3 ? 'narrow' : 'failed'
  return { points, maxPoints, grade, stagesPerfect }
}
