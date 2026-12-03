// src/game3d/procedural-terrain.ts
// Deterministic procedural terrain data (height + colour) for Moon and Mars.
// Pure: no three.js. Used to build displaced meshes and surface textures.

/** mulberry32 PRNG. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function smooth(t: number): number { return t * t * (3 - 2 * t) }

/** Value noise in [0,1]. */
export function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = smooth(x - ix), fy = smooth(y - iy)
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

/** Fractal noise in [0,1]. */
export function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let sum = 0, amp = 0.5, freq = 1, norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * freq, y * freq, seed + i * 101) * amp
    norm += amp
    amp *= 0.5
    freq *= 2
  }
  return sum / norm
}

export interface Crater { readonly x: number; readonly y: number; readonly r: number; readonly depth: number }

/** Crater list in unit-square coordinates. */
export function makeCraters(count: number, seed: number, maxRadius: number): readonly Crater[] {
  const rnd = makeRng(seed)
  const craters: Crater[] = []
  for (let i = 0; i < count; i++) {
    const r = maxRadius * (0.15 + 0.85 * rnd() * rnd())
    craters.push({ x: rnd(), y: rnd(), r, depth: 0.5 + rnd() * 0.5 })
  }
  return craters
}

function craterProfile(dist: number, r: number): number {
  // Bowl inside the rim, raised rim just outside, flat beyond.
  const d = dist / r
  if (d < 1) return -(1 - d * d)
  if (d < 1.35) return 0.35 * Math.exp(-((d - 1.1) * (d - 1.1)) / 0.02)
  return 0
}

export interface HeightField {
  readonly size: number
  /** size*size heights, roughly in [0,1]. */
  readonly data: Float32Array
}

export interface TerrainOptions {
  readonly seed: number
  readonly craterCount: number
  readonly craterRadius: number
  readonly roughness: number // 0..1 large-scale undulation
}

/** Tileable-ish height field with fbm hills and craters. Deterministic. */
export function generateHeightField(size: number, opts: TerrainOptions): HeightField {
  const data = new Float32Array(size * size)
  const craters = makeCraters(opts.craterCount, opts.seed + 7, opts.craterRadius)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const u = i / size, v = j / size
      let h = 0.5 + (fbm(u * 6, v * 6, opts.seed) - 0.5) * opts.roughness
      h += (fbm(u * 40, v * 40, opts.seed + 31) - 0.5) * 0.06
      for (const c of craters) {
        // wrap-around distance so the texture tiles
        let dx = Math.abs(u - c.x); if (dx > 0.5) dx = 1 - dx
        let dy = Math.abs(v - c.y); if (dy > 0.5) dy = 1 - dy
        const dist = Math.hypot(dx, dy)
        if (dist < c.r * 1.4) h += craterProfile(dist, c.r) * 0.25 * c.depth
      }
      data[j * size + i] = Math.min(1, Math.max(0, h))
    }
  }
  return { size, data }
}

export type RGB = readonly [number, number, number]

export interface Palette { readonly low: RGB; readonly high: RGB; readonly tint: RGB }

export const MOON_PALETTE: Palette = { low: [58, 58, 62], high: [150, 148, 144], tint: [0.98, 0.98, 1] }
export const MARS_PALETTE: Palette = { low: [96, 44, 24], high: [200, 120, 70], tint: [1, 0.95, 0.9] }

/** RGBA bytes (size*size*4) from a height field and palette, with grain. */
export function colorizeHeightField(field: HeightField, palette: Palette, seed: number): Uint8ClampedArray {
  const { size, data } = field
  const out = new Uint8ClampedArray(size * size * 4)
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const h = data[j * size + i]!
      const grain = 0.88 + 0.24 * hash2(i, j, seed)
      const k = (j * size + i) * 4
      for (let c = 0; c < 3; c++) {
        const base = palette.low[c]! + (palette.high[c]! - palette.low[c]!) * h
        out[k + c] = base * grain * palette.tint[c]!
      }
      out[k + 3] = 255
    }
  }
  return out
}
