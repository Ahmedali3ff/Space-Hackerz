// src/store/mission-store.ts
// Zustand store for mission-level application state.
// Simulation state lives in the SimulationEngine — this store holds
// a snapshot of the most recent step result plus setup choices.

import { create } from 'zustand'
import type {
  PlanetId,
  BaseConfig,
  ResourceSnapshot,
  FaultState,
  MissionOutcome,
  DecisionLogEntry,
  MissionScore,
  SimulationResult,
  SimulationState,
  ResourceHistoryPoint,
} from '@simulation/types'

// ── State shape ──────────────────────────────────────────────────────────────

export interface MissionState {
  readonly selectedPlanetId: PlanetId | null
  readonly selectedLocationId: string | null
  readonly missionDurationDays: number
  readonly crewSize: number
  readonly baseConfig: BaseConfig | null
  readonly missionActive: boolean
  readonly missionStarted: boolean
  readonly initialResources: ResourceSnapshot | null
  readonly currentResources: ResourceSnapshot | null
  readonly currentMissionDay: number
  readonly activeFaultStates: readonly FaultState[]
  readonly activeEventIds: readonly string[]
  readonly missionOutcome: MissionOutcome
  readonly decisionLog: readonly DecisionLogEntry[]
  readonly missionScore: MissionScore | null
  readonly resourceHistory: readonly ResourceHistoryPoint[]
}

// ── Actions shape ────────────────────────────────────────────────────────────

export interface MissionActions {
  selectPlanet: (planetId: PlanetId) => void
  setSelectedLocation: (id: string) => void
  setMissionDuration: (days: 30 | 60 | 90) => void
  setCrewSize: (crewSize: number) => void
  setBaseConfig: (config: BaseConfig) => void
  startMission: () => void
  setInitialResources: (resources: ResourceSnapshot) => void
  updateFromSimResult: (result: SimulationResult, decisionLog?: readonly DecisionLogEntry[]) => void
  endMission: (score: MissionScore, log?: readonly DecisionLogEntry[]) => void
  resetMission: () => void
  /**
   * Restores the store snapshot after the engine undoes its last step:
   * copies the given simulation state and drops history points and
   * decision-log entries newer than that state.
   */
  applyUndo: (state: SimulationState) => void
}

export type MissionStore = MissionState & MissionActions

// ── Initial state ────────────────────────────────────────────────────────────

export const INITIAL_MISSION_STATE: MissionState = {
  selectedPlanetId: null,
  selectedLocationId: null,
  missionDurationDays: 30,
  crewSize: 0,
  baseConfig: null,
  missionActive: false,
  missionStarted: false,
  initialResources: null,
  currentResources: null,
  currentMissionDay: 0,
  activeFaultStates: [],
  activeEventIds: [],
  missionOutcome: 'ongoing',
  decisionLog: [],
  missionScore: null,
  resourceHistory: [],
}

// ── Store (React hook with .getState() / .setState() / .subscribe() attached) ─

export const useMissionStore = create<MissionStore>()((set) => ({
  ...INITIAL_MISSION_STATE,

  selectPlanet: (planetId: PlanetId): void => {
    set({ selectedPlanetId: planetId })
  },

  setSelectedLocation: (id: string): void => {
    set({ selectedLocationId: id })
  },

  setMissionDuration: (days: 30 | 60 | 90): void => {
    set({ missionDurationDays: days })
  },

  setCrewSize: (crewSize: number): void => {
    set({ crewSize })
  },

  setBaseConfig: (config: BaseConfig): void => {
    set({ baseConfig: config })
  },

  startMission: (): void => {
    set({ missionActive: true, missionStarted: true })
  },

  setInitialResources: (resources: ResourceSnapshot): void => {
    set({ initialResources: resources })
  },

  updateFromSimResult: (result: SimulationResult, decisionLog?: readonly DecisionLogEntry[]): void => {
    set((state) => ({
      currentResources: result.nextState.resources,
      currentMissionDay: result.nextState.missionDay,
      activeFaultStates: result.nextState.faultStates,
      activeEventIds: result.nextState.activeEventIds,
      missionOutcome: result.nextState.outcome,
      resourceHistory: [
        ...state.resourceHistory,
        {
          missionDay: result.nextState.missionDay,
          oxygen_kg: result.nextState.resources.oxygen_kg,
          water_kg: result.nextState.resources.water_kg,
          food_kg: result.nextState.resources.food_kg,
          energy_kWh: result.nextState.resources.energy_kWh,
          cumulativeRadiation_mSv: result.nextState.resources.cumulativeRadiation_mSv,
        },
      ],
      // The hook passes engine.getDecisionLog() on every successful step
      ...(decisionLog !== undefined ? { decisionLog: [...decisionLog] } : {}),
    }))
  },

  endMission: (score: MissionScore, log?: readonly DecisionLogEntry[]): void => {
    set({ missionActive: false, missionScore: score, decisionLog: log ?? [] })
  },

  resetMission: (): void => {
    set({ ...INITIAL_MISSION_STATE })
  },

  applyUndo: (state: SimulationState): void => {
    set((current) => ({
      currentResources: state.resources,
      currentMissionDay: state.missionDay,
      activeFaultStates: state.faultStates,
      activeEventIds: state.activeEventIds,
      missionOutcome: state.outcome,
      resourceHistory: current.resourceHistory.filter(
        (point) => point.missionDay <= state.missionDay,
      ),
      decisionLog: current.decisionLog.filter(
        (entry) => entry.missionDay <= state.missionDay,
      ),
    }))
  },
}))

// ── Named alias for direct test access (same reference) ──────────────────────
// Tests can call `missionStore.getState()` / `missionStore.setState()` directly
// because create() attaches those methods to the hook.

export const missionStore = useMissionStore
