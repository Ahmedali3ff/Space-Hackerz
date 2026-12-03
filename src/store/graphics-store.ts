// src/store/graphics-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GraphicsQuality } from '@/game3d/quality'

interface GraphicsState {
  readonly quality: GraphicsQuality
  setQuality: (quality: GraphicsQuality) => void
}

export const useGraphicsStore = create<GraphicsState>()(
  persist((set) => ({ quality: 'medium', setQuality: (quality) => set({ quality }) }), { name: 'space-hackerz-graphics-v1' }),
)
