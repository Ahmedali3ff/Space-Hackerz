// src/game3d/components/TerrainGround.tsx
// Displaced, textured ground for Moon and Mars. Surface data is generated
// procedurally (see procedural-terrain.ts), so no image downloads are needed.
import { useMemo } from 'react'
import * as THREE from 'three'
import {
  generateHeightField, colorizeHeightField, MOON_PALETTE, MARS_PALETTE, type TerrainOptions,
} from '../procedural-terrain'
import { QUALITY_PRESETS } from '../quality'
import { useGraphicsStore } from '@store/graphics-store'

const SIZE = 160
/** The habitat sits in a flat plateau; terrain rises smoothly beyond it. */
const FLAT_RADIUS = 26
const FADE_WIDTH = 30
const MAX_RELIEF = 5

const OPTIONS: Readonly<Record<'moon' | 'mars', TerrainOptions>> = {
  moon: { seed: 11, craterCount: 22, craterRadius: 0.11, roughness: 0.45 },
  mars: { seed: 23, craterCount: 10, craterRadius: 0.09, roughness: 0.75 },
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function TerrainGround({ planet }: { readonly planet: 'moon' | 'mars' }): JSX.Element {
  const quality = useGraphicsStore((s) => s.quality)
  const preset = QUALITY_PRESETS[quality]

  const { geometry, colorMap, bumpMap } = useMemo(() => {
    const opts = OPTIONS[planet]
    const field = generateHeightField(preset.textureSize, opts)
    const palette = planet === 'moon' ? MOON_PALETTE : MARS_PALETTE

    const pixels = colorizeHeightField(field, palette, opts.seed)
    const colorCanvas = document.createElement('canvas')
    colorCanvas.width = colorCanvas.height = field.size
    const ctx = colorCanvas.getContext('2d')
    if (ctx) {
      const img = ctx.createImageData(field.size, field.size)
      img.data.set(pixels)
      ctx.putImageData(img, 0, 0)
    }
    const colorTex = new THREE.CanvasTexture(colorCanvas)
    colorTex.colorSpace = THREE.SRGBColorSpace
    colorTex.anisotropy = 4

    const bumpCanvas = document.createElement('canvas')
    bumpCanvas.width = bumpCanvas.height = field.size
    const bctx = bumpCanvas.getContext('2d')
    if (bctx) {
      const img = bctx.createImageData(field.size, field.size)
      for (let i = 0; i < field.data.length; i++) {
        const v = Math.round(field.data[i]! * 255)
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
        img.data[i * 4 + 3] = 255
      }
      bctx.putImageData(img, 0, 0)
    }
    const bumpTex = new THREE.CanvasTexture(bumpCanvas)

    const segs = preset.terrainSegments
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, segs, segs)
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i) // plane is XY before rotation
      const u = (x / SIZE + 0.5), v = (y / SIZE + 0.5)
      const px = Math.min(field.size - 1, Math.floor(u * field.size))
      const py = Math.min(field.size - 1, Math.floor(v * field.size))
      const h = field.data[py * field.size + px]!
      const dist = Math.hypot(x, y)
      const blend = smoothstep(FLAT_RADIUS, FLAT_RADIUS + FADE_WIDTH, dist)
      pos.setZ(i, (h - 0.5) * 2 * MAX_RELIEF * blend)
    }
    geo.computeVertexNormals()
    return { geometry: geo, colorMap: colorTex, bumpMap: bumpTex }
  }, [planet, preset.terrainSegments, preset.textureSize])

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} receiveShadow>
      <meshStandardMaterial
        map={colorMap}
        bumpMap={bumpMap}
        bumpScale={planet === 'moon' ? 1.6 : 1.2}
        roughness={planet === 'moon' ? 0.97 : 0.92}
        metalness={0}
      />
    </mesh>
  )
}
