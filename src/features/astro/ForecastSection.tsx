// src/features/astro/ForecastSection.tsx
// Resource history chart, run-out forecast and what-if scenarios. Scenarios never change the mission.
import { useMemo, useState } from 'react'
import { useResourceHistory } from '@/features/mission-control/resource-history'
import type { ResourceKey } from '@/features/mission-control/resource-history'
import { forecastEmpty, whatIfEmpty } from '@/ai/forecast/resource-forecast'
import type { HistoryPoint } from '@/ai/forecast/resource-forecast'
import { LOW_RESOURCE_PERCENT } from '@/ai/analysis'

const RESOURCES: readonly ResourceKey[] = ['oxygen', 'water', 'food', 'energy']
const FACTORS: readonly { label: string; value: number }[] = [
  { label: 'Half use', value: 0.5 },
  { label: 'Current use', value: 1 },
  { label: '1.5× use', value: 1.5 },
  { label: 'Double use', value: 2 },
]

const W = 320
const H = 140
const PAD = 24

function Chart({ points }: { readonly points: readonly HistoryPoint[] }): JSX.Element {
  const sorted = [...points].sort((a, b) => a.day - b.day)
  const minDay = sorted[0]?.day ?? 0
  const maxDay = sorted[sorted.length - 1]?.day ?? 1
  const span = Math.max(1, maxDay - minDay)
  const x = (day: number): number => PAD + ((day - minDay) / span) * (W - PAD * 2)
  const y = (pct: number): number => H - PAD - (Math.min(100, Math.max(0, pct)) / 100) * (H - PAD * 2)
  const line = sorted.map((p) => `${x(p.day).toFixed(1)},${y(p.percent).toFixed(1)}`).join(' ')
  const thresholdY = y(LOW_RESOURCE_PERCENT)

  return (
    <figure className="flex flex-col gap-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Resource level over ${sorted.length} recorded days, latest ${sorted[sorted.length - 1]?.percent ?? 0} percent`}
        className="w-full"
      >
        <line x1={PAD} x2={W - PAD} y1={H - PAD} y2={H - PAD} className="astro-border" stroke="currentColor" strokeOpacity="0.4" />
        <line x1={PAD} x2={W - PAD} y1={thresholdY} y2={thresholdY} stroke="var(--astro-warn)" strokeDasharray="4 4" />
        <text x={W - PAD} y={thresholdY - 4} textAnchor="end" fontSize="10" fill="var(--astro-warn)">low</text>
        {sorted.length > 1 ? <polyline points={line} fill="none" stroke="var(--astro-accent)" strokeWidth="2.5" /> : null}
        {sorted.map((p) => (
          <circle key={p.day} cx={x(p.day)} cy={y(p.percent)} r="3" fill="var(--astro-accent)" />
        ))}
        <text x={PAD} y={H - 6} fontSize="10" fill="var(--astro-muted)">Day {minDay}</text>
        <text x={W - PAD} y={H - 6} textAnchor="end" fontSize="10" fill="var(--astro-muted)">Day {maxDay}</text>
      </svg>
      <figcaption className="text-xs astro-muted">Recorded once per day from the simulation.</figcaption>
    </figure>
  )
}

export function ForecastSection(): JSX.Element {
  const history = useResourceHistory()
  const [resource, setResource] = useState<ResourceKey>('oxygen')
  const [factor, setFactor] = useState<number>(1)

  const points = history[resource]
  const real = useMemo(() => forecastEmpty(points), [points])
  const scenario = useMemo(() => whatIfEmpty(points, factor), [points, factor])

  return (
    <section aria-label="Resource forecast" className="flex flex-col gap-4">
      <div role="group" aria-label="Choose a resource" className="flex flex-wrap gap-2">
        {RESOURCES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={resource === r}
            onClick={() => setResource(r)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize focus-visible:outline focus-visible:outline-2 ${resource === r ? 'astro-accent-bg' : 'astro-surface astro-text astro-border border'}`}
          >
            {r}
          </button>
        ))}
      </div>

      {points.length === 0 ? (
        <p className="rounded-2xl astro-surface p-4 text-sm astro-muted">Start a mission to record daily levels.</p>
      ) : (
        <div className="rounded-2xl astro-surface p-4 shadow-sm">
          <Chart points={points} />
        </div>
      )}

      <div className="rounded-2xl astro-surface p-4 shadow-sm">
        <h2 className="text-base font-semibold astro-text">Forecast</h2>
        {real.available ? (
          <p className="mt-2 text-sm astro-text">
            Falling about <span className="font-bold tabular-nums">{Math.abs(real.perDay).toFixed(1)}%</span> per day.
            At this pace it reaches zero in about <span className="font-bold tabular-nums">{real.daysLeft.toFixed(1)}</span> days.
          </p>
        ) : (
          <p className="mt-2 text-sm astro-muted">{real.reason}</p>
        )}
      </div>

      <div className="rounded-2xl astro-surface p-4 shadow-sm">
        <h2 className="text-base font-semibold astro-text">What if we used more or less?</h2>
        <p className="mt-1 text-xs astro-muted">A hypothetical scenario. Your mission is not changed.</p>
        <div role="group" aria-label="Use factor" className="mt-3 flex flex-wrap gap-2">
          {FACTORS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={factor === f.value}
              onClick={() => setFactor(f.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 ${factor === f.value ? 'astro-accent-bg' : 'astro-text astro-border border'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {scenario.available ? (
          <p className="mt-3 text-sm astro-text">
            Scenario: about <span className="font-bold tabular-nums">{scenario.daysLeft.toFixed(1)}</span> days left at this use.
          </p>
        ) : (
          <p className="mt-3 text-sm astro-muted">{scenario.reason}</p>
        )}
      </div>
    </section>
  )
}
