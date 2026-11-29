// src/ai/assistant/quick-actions.ts
// Quick actions for the Astro-AI assistant. Each one is deterministic and built from simulation facts,
// so the assistant never invents a number. NO React, Zustand, or Phaser imports.

import { analyzeMission } from '../analysis/mission-analysis'
import { buildErrorItems, summarizeErrors } from '../errors/error-center'
import { GAME_SYSTEMS } from '../systems/game-systems'
import type { SimulationContext } from '../simulation-context'
import type { DecisionLogEntry } from '@simulation/types'
import { forecastEmpty } from '../forecast/resource-forecast'
import type { HistoryPoint } from '../forecast/resource-forecast'

/** Recorded daily levels per resource, as the forecast reads them. */
export type HistoryByResource = Readonly<Partial<Record<'oxygen' | 'water' | 'food' | 'energy', readonly HistoryPoint[]>>>

export type QuickActionId = 'analyze' | 'resources' | 'errors' | 'predict' | 'explain'

export const QUICK_ACTIONS: readonly { id: QuickActionId; label: string }[] = [
  { id: 'analyze', label: 'Analyse mission' },
  { id: 'resources', label: 'Check resources' },
  { id: 'errors', label: 'Detect errors' },
  { id: 'predict', label: 'Predict risks' },
  { id: 'explain', label: 'Explain current system' },
]

export interface QuickResponse {
  readonly action: QuickActionId
  readonly title: string
  readonly lines: readonly string[]
}

/** The system most at risk right now, mapped to a game system from the guide. */
function mostAtRiskSystem(ctx: SimulationContext): string {
  const levels: Array<[string, number]> = [
    ['oxygen', ctx.resourceLevels.oxygenPercent],
    ['water', ctx.resourceLevels.waterPercent],
    ['food', ctx.resourceLevels.foodPercent],
    ['energy', ctx.resourceLevels.energyPercent],
  ]
  levels.sort((a, b) => a[1] - b[1])
  return levels[0]![0]
}

export function runQuickAction(
  action: QuickActionId,
  ctx: SimulationContext,
  decisionLog: readonly DecisionLogEntry[],
  history: HistoryByResource = {},
): QuickResponse {
  const analysis = analyzeMission(ctx)

  switch (action) {
    case 'analyze': {
      const lines = [
        `Overall status: ${analysis.overallRisk}. ${analysis.criticalCount} critical, ${analysis.warningCount} warnings.`,
        ...analysis.problems.slice(0, 3).map((p) => `${p.title}: ${p.detail}`),
      ]
      if (analysis.recommendations.length > 0) lines.push(`Next step: ${analysis.recommendations[0]!.action}`)
      return { action, title: 'Mission analysis', lines }
    }

    case 'resources': {
      const lines = analysis.resources.map((r) => `${r.resource[0]!.toUpperCase()}${r.resource.slice(1)}: ${r.percent}% (${r.status})`)
      return { action, title: 'Resources', lines }
    }

    case 'errors': {
      const items = buildErrorItems(decisionLog, ctx)
      const summary = summarizeErrors(items)
      if (items.length === 0) {
        return { action, title: 'Error detection', lines: ['No issues detected in the current mission.'] }
      }
      const lines = [
        `${summary.total} items: ${summary.critical} critical, ${summary.warnings} warnings, ${summary.optimizations} optimisations.`,
        ...items.slice(0, 3).map((i) => `${i.title}. ${i.betterChoice}`),
      ]
      return { action, title: 'Error detection', lines }
    }

    case 'predict': {
      const lines: string[] = []
      let anyForecast = false
      for (const key of ['oxygen', 'water', 'food', 'energy'] as const) {
        const f = forecastEmpty(history[key] ?? [])
        if (f.available) {
          anyForecast = true
          lines.push(`${key[0]!.toUpperCase()}${key.slice(1)}: about ${f.daysLeft.toFixed(1)} days left at the current pace.`)
        }
      }
      if (!anyForecast) lines.push(analysis.forecast.reason)
      const risky = analysis.problems.filter((p) => p.severity !== 'stable').slice(0, 3)
      if (risky.length === 0) lines.push('No current risk points to watch.')
      else lines.push(...risky.map((p) => `Watch: ${p.title}. ${p.detail}`))
      return { action, title: 'Risk outlook', lines }
    }

    case 'explain': {
      const id = mostAtRiskSystem(ctx)
      const system = GAME_SYSTEMS.find((s) => s.id === id)
      if (system === undefined) return { action, title: 'System', lines: ['No system information is available.'] }
      return {
        action,
        title: `${system.name} (most at risk now)`,
        lines: [system.summary, `In ASTRA: ${system.inGame}`, `Why it matters: ${system.importance}`],
      }
    }
  }
}
