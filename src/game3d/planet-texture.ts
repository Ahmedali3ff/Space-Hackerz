// Procedural Earth textures (no external images, so no licence needed).
import { fbm } from './procedural-terrain'

export interface EarthPixels { readonly color: Uint8ClampedArray; readonly clouds: Uint8ClampedArray }

/** Equirectangular Earth-like map: ocean depth shading, continents, ice caps, plus a cloud alpha map. */
export function generateEarthPixels(w: number, h: number, seed = 7): EarthPixels {
  const color = new Uint8ClampedArray(w * h * 4)
  const clouds = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) {
    const lat = (y / h - 0.5) * Math.PI
    const polar = Math.abs(Math.sin(lat))
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2
      // sample 3D-ish noise on a cylinder so the seam wraps
      const nx = Math.cos(lon) * 2.2 + 3, ny = Math.sin(lon) * 2.2 + 3, nz = Math.sin(lat) * 2.6
      const land = fbm(nx + nz * 0.7, ny + nz * 1.3, seed, 6)
      const i = (y * w + x) * 4
      let r: number, g: number, b: number
      const coast = land - 0.52
      if (coast < 0) {
        const d = Math.min(1, -coast * 5)
        r = 8 + (1 - d) * 40; g = 40 + (1 - d) * 90; b = 95 + (1 - d) * 90
      } else {
        const alt = Math.min(1, coast * 4)
        const dry = fbm(nx * 1.7, ny * 1.7 + nz, seed + 3, 4)
        r = 40 + alt * 90 + dry * 60; g = 90 + (1 - alt) * 40 + dry * 20; b = 40 + alt * 40
        if (Math.abs(Math.sin(lat)) < 0.5 && dry > 0.6) { r += 60; g += 30 }
      }
      const ice = Math.max(0, (polar - 0.82) * 7 + (fbm(nx, ny, seed + 5, 3) - 0.5))
      if (ice > 0) { const k = Math.min(1, ice); r += (240 - r) * k; g += (245 - g) * k; b += (250 - b) * k }
      color[i] = r; color[i + 1] = g; color[i + 2] = b; color[i + 3] = 255
      const c = fbm(nx * 1.3 + 9, ny * 1.3 + nz * 1.6, seed + 11, 6)
      const a = Math.max(0, Math.min(1, (c - 0.5) * 3.2))
      clouds[i] = 255; clouds[i + 1] = 255; clouds[i + 2] = 255; clouds[i + 3] = a * 235
    }
  }
  return { color, clouds }
}
