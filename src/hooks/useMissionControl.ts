// src/hooks/useMissionControl.ts
// Primary bridge between the React presentation layer and the SimulationEngine.
// All simulation calls flow through this hook.

import { useRef } from 'react'
import { SimulationEngine } from '@simulation/core/simulation-engine'
import { missionStore, useMissionStore } from '@store/mission-store'
import { useAppStore } from '@store/app-store'
import { useMissionProgressStore } from '@store/mission-progress-store'
import { useLearningStore } from '@store/learning-store'
import { applyLoadout } from '@/education/loadout'
import { countMistakes } from '@/education/training'
import { useGameplaySettingsStore } from '@store/gameplay-settings-store'
import { scaleResourcesForDifficulty } from '@/player-control/difficulty'
import { evaluateMissionTasks } from '@/services/mission-task-evaluator'
import { getLocationById } from '@/data/locations'
import { applyLocationModifier } from '@simulation/planets/location-modifier'
import { MOON_PROFILE } from '@data/nasa/moon-profile'
import { MARS_PROFILE } from '@data/nasa/mars-profile'
import { useDailyChallengeStore } from '@store/daily-challenge-store'
import { calculateCombo } from '@simulation/core/combo'
import { getDefaultCrew } from '@simulation/crew/default-crew'
import type {
  PlanetId,
  BaseConfig,
  ResourceSnapshot,
  FaultState,
  MissionOutcome,
  DecisionLogEntry,
  MissionScore,
  ResourceHistoryPoint,
  PlanetProfile,
} from '@simulation/types'

// ── Return type ───────────────────────────────────────────────────────────────

export interface UseMissionControlReturn {
  // State derived from stores
  readonly selectedPlanetId: PlanetId | null
  readonly selectedLocationId: string | null
  readonly missionDurationDays: number
  readonly crewSize: number
  readonly baseConfig: BaseConfig | null
  readonly missionActive: boolean
  readonly missionStarted: boolean
  readonly currentResources: ResourceSnapshot | null
  readonly currentMissionDay: number
  readonly activeFaultStates: readonly FaultState[]
  readonly activeEventIds: readonly string[]
  readonly missionOutcome: MissionOutcome
  readonly decisionLog: readonly DecisionLogEntry[]
  readonly missionScore: MissionScore | null
  readonly resourceHistory: readonly ResourceHistoryPoint[]
  readonly isLoading: boolean
  readonly globalError: string | null
  readonly commanderName: string
  readonly currentMissionId: string | null

  // Actions
  initializeMission: () => void
  advanceDay: () => void
  resolveEvent: (eventId: string, choiceId: string) => void
  emergencyRation: () => void
  /**
   * Undoes the most recent decision (advance day, event choice or ration),
   * restoring resources, day, events, faults and decision log. Returns true
   * when a decision was undone.
   */
  undoLastDecision: () => boolean
  endMission: () => void
  setSelectedLocation: (id: string) => void
  setMissionDuration: (days: 30 | 60 | 90) => void
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useMissionControl(): UseMissionControlReturn {
  const engineRef = useRef<SimulationEngine | null>(null)

  // Store state selectors
  const selectedPlanetId = useMissionStore((s) => s.selectedPlanetId)
  const selectedLocationId = useMissionStore((s) => s.selectedLocationId)
  const missionDurationDays = useMissionStore((s) => s.missionDurationDays)
  const crewSize = useMissionStore((s) => s.crewSize)
  const baseConfig = useMissionStore((s) => s.baseConfig)
  const missionActive = useMissionStore((s) => s.missionActive)
  const missionStarted = useMissionStore((s) => s.missionStarted)
  const currentResources = useMissionStore((s) => s.currentResources)
  const currentMissionDay = useMissionStore((s) => s.currentMissionDay)
  const activeFaultStates = useMissionStore((s) => s.activeFaultStates)
  const activeEventIds = useMissionStore((s) => s.activeEventIds)
  const missionOutcome = useMissionStore((s) => s.missionOutcome)
  const decisionLog = useMissionStore((s) => s.decisionLog)
  const missionScore = useMissionStore((s) => s.missionScore)
  const resourceHistory = useMissionStore((s) => s.resourceHistory)

  const isLoading = useAppStore((s) => s.isLoading)
  const globalError = useAppStore((s) => s.globalError)

  const commanderName = useMissionProgressStore((s) => s.commanderName)
  const currentMissionId = useMissionProgressStore((s) => s.currentMissionId)

  // ── Internal helper ────────────────────────────────────────────────────────

  /**
   * Checks which mission tasks have become newly satisfied and records them
   * in useMissionProgressStore. Called after every simulation step.
   */
  function checkAndCompleteTasks(): void {
    const progressStore = useMissionProgressStore.getState()
    const currentMission = progressStore.getCurrentMission()
    if (currentMission === null) return

    const currentState = missionStore.getState()
    const satisfiedTaskIds = evaluateMissionTasks(currentMission, {
      currentMissionDay: currentState.currentMissionDay,
      resourceHistory: currentState.resourceHistory,
      decisionLog: currentState.decisionLog,
      missionScore: currentState.missionScore,
      selectedPlanetId: currentState.selectedPlanetId,
    })

    const alreadyCompleted =
      progressStore.missions[currentMission.id]?.completedTaskIds ?? []

    for (const taskId of satisfiedTaskIds) {
      if (!alreadyCompleted.includes(taskId)) {
        progressStore.completeTask(currentMission.id, taskId)
      }
    }
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  /**
   * Validates store setup state, creates a new SimulationEngine, and starts
   * the mission. Must be called before advanceDay or resolveEvent.
   */
  function initializeMission(): void {
    const {
      selectedPlanetId: planet,
      crewSize: crew,
      baseConfig: config,
      selectedLocationId: locationId,
      missionDurationDays: durationDays,
    } = missionStore.getState()

    if (planet === null) {
      useAppStore.getState().setGlobalError('No planet selected. Please choose a destination.')
      return
    }
    if (crew === 0) {
      useAppStore.getState().setGlobalError('Crew size must be at least 1.')
      return
    }
    if (config === null) {
      useAppStore.getState().setGlobalError('Base configuration is missing.')
      return
    }

    // Resolve planet profile, apply location modifier if a location was selected
    const basePlanetProfiles: Readonly<Record<string, PlanetProfile>> = {
      moon: MOON_PROFILE,
      mars: MARS_PROFILE,
    }
    const baseProfile = basePlanetProfiles[planet]
    if (locationId !== null) {
      const location = getLocationById(locationId)
      if (location !== undefined) {
        // effectiveProfile computed here for future use when engine accepts profile override
        void applyLocationModifier(baseProfile, location.modifier)
      }
    }

    // Calculate initial resources scaled to crew size and battery capacity,
    // then apply the player's difficulty setting to the starting reserves.
    const baseResources: ResourceSnapshot = {
      oxygen_kg: crew * 0.84 * 30,
      water_kg: crew * 3.0 * 30,
      food_kg: crew * 1.8 * 30,
      energy_kWh: config.batteryCapacity_kWh * 0.8,
      cumulativeRadiation_mSv: 0,
    }
    // Difficulty first, then the pre-launch loadout bonus on top.
    const initialResources = applyLoadout(
      scaleResourcesForDifficulty(baseResources, useGameplaySettingsStore.getState().difficulty),
      useLearningStore.getState().loadout,
    )

    engineRef.current = new SimulationEngine({
      planetId: planet,
      crewSize: crew,
      baseConfig: config,
      seed: useDailyChallengeStore.getState().activeSeed ?? Date.now(),
      initialResources,
      missionDurationDays: durationDays,
      crew: getDefaultCrew(crew),
    })

    missionStore.getState().setInitialResources(initialResources)
    missionStore.getState().startMission()
  }

  /**
   * Advances the simulation by one day. Requires an initialized engine.
   */
  function advanceDay(): void {
    if (engineRef.current === null) {
      useAppStore.getState().setGlobalError('Mission not initialized. Please start the mission first.')
      return
    }

    const result = engineRef.current.step({ type: 'ADVANCE_DAY' })

    if (result.success) {
      // Non-null: we just null-checked engineRef.current above
      missionStore.getState().updateFromSimResult(result.value, engineRef.current!.getDecisionLog())
      checkAndCompleteTasks()
    } else {
      useAppStore.getState().setGlobalError(result.error.message)
    }
  }

  /**
   * Resolves an active event by applying the chosen consequence.
   */
  function resolveEvent(eventId: string, choiceId: string): void {
    if (engineRef.current === null) {
      useAppStore.getState().setGlobalError('Mission not initialized. Please start the mission first.')
      return
    }

    const result = engineRef.current.step({ type: 'RESOLVE_EVENT', eventId, choiceId })

    if (result.success) {
      // Non-null: we just null-checked engineRef.current above
      missionStore.getState().updateFromSimResult(result.value, engineRef.current!.getDecisionLog())
      checkAndCompleteTasks()
    } else {
      useAppStore.getState().setGlobalError(result.error.message)
    }
  }

  /**
   * Applies emergency ration mode for one day (halves food consumption).
   */
  function emergencyRation(): void {
    if (engineRef.current === null) {
      useAppStore.getState().setGlobalError('Mission not initialized. Please start the mission first.')
      return
    }

    const result = engineRef.current.step({ type: 'EMERGENCY_RATION' })

    if (result.success) {
      // Non-null: we just null-checked engineRef.current above
      missionStore.getState().updateFromSimResult(result.value, engineRef.current!.getDecisionLog())
    } else {
      useAppStore.getState().setGlobalError(result.error.message)
    }
  }

  /**
   * Undoes the most recent decision by restoring the engine's snapshot and
   * mirroring it into the mission store. Single-level undo.
   */
  function undoLastDecision(): boolean {
    if (engineRef.current === null) return false
    const undone = engineRef.current.undoLastStep()
    if (undone) {
      missionStore.getState().applyUndo(engineRef.current.getState())
    }
    return undone
  }

  /**
   * Ends the mission, calculates the final score, and updates the store
   * with both the score and the full accumulated decision log.
   */
  function endMission(): void {
    if (engineRef.current === null) {
      useAppStore.getState().setGlobalError('Mission not initialized.')
      return
    }

    const score = engineRef.current.getMissionScore()
    const log = engineRef.current.getDecisionLog()
    missionStore.getState().endMission(score, log)
    useLearningStore.getState().addMistakes(countMistakes(log))

    // Daily challenge: post the score (plus combo bonus) to the local leaderboard.
    const daily = useDailyChallengeStore.getState()
    if (daily.activeDateKey !== null) {
      daily.submitScore({
        name: useMissionProgressStore.getState().commanderName || 'Commander',
        score: score.finalScore + calculateCombo(log).bonusPoints,
        dateKey: daily.activeDateKey,
      })
      daily.clearDaily()
    }
  }

  return {
    selectedPlanetId,
    selectedLocationId,
    missionDurationDays,
    crewSize,
    baseConfig,
    missionActive,
    missionStarted,
    currentResources,
    currentMissionDay,
    activeFaultStates,
    activeEventIds,
    missionOutcome,
    decisionLog,
    missionScore,
    resourceHistory,
    isLoading,
    globalError,
    commanderName,
    currentMissionId,
    initializeMission,
    advanceDay,
    resolveEvent,
    emergencyRation,
    undoLastDecision,
    endMission,
    setSelectedLocation: missionStore.getState().setSelectedLocation,
    setMissionDuration: missionStore.getState().setMissionDuration,
  }
}
