// src/store/learning-store.ts
// Persisted learning data: cumulative mistakes and the pre-launch loadout.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { EMPTY_MISTAKES, mergeMistakes, type MistakeCounts } from '@/education/training'
import { EMPTY_LOADOUT, type Loadout } from '@/education/loadout'

interface LearningState {
  readonly mistakes: MistakeCounts
  readonly loadout: Loadout
  addMistakes: (counts: MistakeCounts) => void
  setLoadout: (loadout: Loadout) => void
  resetMistakes: () => void
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      mistakes: EMPTY_MISTAKES,
      loadout: EMPTY_LOADOUT,
      addMistakes: (counts) => set((s) => ({ mistakes: mergeMistakes(s.mistakes, counts) })),
      setLoadout: (loadout) => set({ loadout }),
      resetMistakes: () => set({ mistakes: EMPTY_MISTAKES }),
    }),
    { name: 'space-hackerz-learning-v1' },
  ),
)
