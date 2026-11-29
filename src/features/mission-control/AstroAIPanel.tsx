// src/features/mission-control/AstroAIPanel.tsx
// Wires AstroAssistant to the hint-button UI.
// Instantiates the assistant once via useMemo; consumes context via useAstroContext.
// Single "A little hint, Astro?" button — becomes "Ask another hint" after first response.

import { useState, useMemo } from 'react'
import { runQuickAction, QUICK_ACTIONS } from '@/ai/assistant/quick-actions'
import type { QuickActionId } from '@/ai/assistant/quick-actions'
import { useAstroSession, appendSessionEntry, dropStaleSession } from './astro-session'
import { useEffect } from 'react'
import { useMissionStore } from '@store/mission-store'
import { useResourceHistory } from './resource-history'
import { Link } from 'react-router-dom'
import { AstroAssistant } from '@ai/astro-assistant'
import { useAstroContext } from '@/hooks/useAstroContext'
import { Card } from '@/components/common/Card'
import { AI_PROXY_URL } from '@/services/api-client'
import { PrimaryButton } from '@/components/common/PrimaryButton'
import { MissionAnalysisSummary } from './MissionAnalysisSummary'
import { AstroToolsSection } from './AstroToolsSection'

interface AstroAIPanelProps {}

export function AstroAIPanel(_props: AstroAIPanelProps): JSX.Element {
  // Instantiate assistant exactly once per component lifetime via useMemo.
  const assistant = useMemo(
    () =>
      new AstroAssistant({
        proxyUrl: AI_PROXY_URL,
      }),
    [],
  )

  const context = useAstroContext()

  // The conversation lives in the session store, so closing and reopening the panel keeps it.
  const session = useAstroSession()
  const decisionLog = useMissionStore((s) => s.decisionLog)
  const history = useResourceHistory()
  const [isLoading, setIsLoading] = useState(false)

  // A conversation from an earlier mission is dropped when a new mission starts.
  useEffect(() => {
    if (context !== null) dropStaleSession(context.missionDay)
  }, [context])

  const isOffline = !assistant.isAvailable()
  const hasResponded = session.some((e) => e.kind === 'hint')
  const buttonLabel = hasResponded ? 'Ask another hint' : 'A little hint, Astro?'

  async function handleHint(): Promise<void> {
    if (context === null || isLoading) return
    setIsLoading(true)
    try {
      const response = await assistant.explainEvent(context)
      appendSessionEntry({ kind: 'hint', day: context.missionDay, response })
    } finally {
      setIsLoading(false)
    }
  }

  function onHint(): void {
    void handleHint()
  }

  // Quick actions are deterministic: they read the simulation and never call the model.
  function onQuick(action: QuickActionId): void {
    if (context === null) return
    appendSessionEntry({ kind: 'quick', day: context.missionDay, response: runQuickAction(action, context, decisionLog, history) })
  }

  return (
    <Card accent="teal" className="flex flex-col gap-4">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display2 text-lg font-semibold astro-text">Astro-AI</h2>
          <p className="text-xs astro-muted">Your mission co-pilot</p>
        </div>
        {isOffline ? (
          <span className="inline-flex items-center gap-1 rounded-full astro-warn-chip px-2.5 py-1 text-[10px] font-semibold">
            📡 Offline mode — using knowledge base
          </span>
        ) : null}
      </div>

      {/* Message list */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Astro-AI messages"
        className="flex flex-col gap-3 max-h-64 overflow-y-auto"
      >
        {session.length === 0 && !isLoading ? (
          <p className="text-sm astro-muted">Ask me anything about your mission!</p>
        ) : null}

        {session.map((entry, i) => (
          <div
            key={i}
            className="flex flex-col gap-2 rounded-xl astro-tint astro-border border p-3"
          >
            {entry.kind === 'hint' ? (
              <>
                <p className="text-sm leading-relaxed astro-text">{entry.response.explanation}</p>
                {entry.response.scienceFact !== undefined ? (
                  <p className="text-xs italic astro-muted">🔬 Science fact: {entry.response.scienceFact}</p>
                ) : null}
                {entry.response.suggestion !== undefined ? (
                  <p className="text-xs font-semibold astro-accent-text">→ Try this: {entry.response.suggestion}</p>
                ) : null}
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase astro-muted">{entry.response.title}</p>
                <ul className="flex flex-col gap-1 text-sm astro-text">
                  {entry.response.lines.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </>
            )}
          </div>
        ))}

        {/* Loading state — teal pulsing dot + text */}
        {isLoading ? (
          <div
            className="flex items-center gap-2 text-sm astro-accent-text"
            aria-label="Astro is thinking"
          >
            <span
              className="inline-block w-2 h-2 rounded-full astro-accent-bg animate-pulse"
              aria-hidden="true"
            />
            <span>Astro is thinking...</span>
          </div>
        ) : null}
      </div>

      {/* Quick actions: deterministic, no model call */}
      <div className="flex flex-wrap gap-2" aria-label="Quick actions">
        {QUICK_ACTIONS.map((a) => (
          <button
            key={a.id}
            type="button"
            disabled={context === null}
            onClick={() => onQuick(a.id)}
            className="rounded-full border astro-border px-3 py-1.5 text-xs font-semibold astro-text astro-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Hint button */}
      <div>
        <PrimaryButton
          variant="hint"
          size="md"
          disabled={isLoading || context === null}
          onClick={onHint}
          ariaLabel={buttonLabel}
        >
          {buttonLabel}
        </PrimaryButton>
        {context === null ? (
          <p className="mt-1 text-xs astro-muted text-center">
            Start your mission to consult Astro-AI.
          </p>
        ) : null}
      </div>

      <Link to="/astro" className="text-sm font-semibold astro-link underline underline-offset-2">Open the Astro-AI command centre</Link>

      <MissionAnalysisSummary context={context} />

      <AstroToolsSection />
    </Card>
  )
}
