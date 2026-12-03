// src/game3d/quality.ts
// Graphics quality presets. Pure data, no three.js imports.
export type GraphicsQuality = 'low' | 'medium' | 'high'

export interface QualitySettings {
  readonly shadowMapSize: number
  readonly terrainSegments: number
  readonly textureSize: number
  readonly postProcessing: boolean
  readonly bloom: boolean
  readonly dust: number // sparkle count, 0 = off
  readonly dpr: readonly [number, number]
}

export const QUALITY_PRESETS: Readonly<Record<GraphicsQuality, QualitySettings>> = {
  low: { shadowMapSize: 1024, terrainSegments: 64, textureSize: 256, postProcessing: false, bloom: false, dust: 0, dpr: [1, 1] },
  medium: { shadowMapSize: 2048, terrainSegments: 128, textureSize: 512, postProcessing: true, bloom: false, dust: 120, dpr: [1, 1.5] },
  high: { shadowMapSize: 4096, terrainSegments: 192, textureSize: 1024, postProcessing: true, bloom: true, dust: 300, dpr: [1, 2] },
}

export function isGraphicsQuality(value: unknown): value is GraphicsQuality {
  return value === 'low' || value === 'medium' || value === 'high'
}
