// src/game3d/components/EarthInSky.tsx
// Procedurally textured Earth: continents, polar ice, drifting clouds, fresnel atmosphere glow.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { generateEarthPixels } from '../planet-texture'
import { useGraphicsStore } from '@store/graphics-store'

function toTexture(data: Uint8ClampedArray, w: number, h: number, srgb: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.putImageData(new ImageData(new Uint8ClampedArray(data), w, h), 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

const ATMOS_VERT = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`
const ATMOS_FRAG = `varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.6); gl_FragColor = vec4(0.38, 0.62, 1.0, 1.0) * f * 1.6; }`

export function EarthInSky(): JSX.Element {
  const quality = useGraphicsStore((s) => s.quality)
  const cloudRef = useRef<THREE.Mesh>(null)
  const size = quality === 'low' ? 256 : quality === 'medium' ? 512 : 1024
  const { map, cloudMap } = useMemo(() => {
    const px = generateEarthPixels(size, size / 2)
    return { map: toTexture(px.color, size, size / 2, true), cloudMap: toTexture(px.clouds, size, size / 2, true) }
  }, [size])
  // Real Earth map (CC BY 4.0, see CREDITS.md) on Medium/High. Procedural map stays as the fallback.
  const [realMap, setRealMap] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    if (quality === 'low') { setRealMap(null); return }
    let cancelled = false
    new THREE.TextureLoader().load(
      '/assets/real/earth-2k.jpg',
      (tex) => { if (cancelled) return; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; setRealMap(tex) },
      undefined,
      () => { if (!cancelled) setRealMap(null) },
    )
    return () => { cancelled = true }
  }, [quality])
  const earthMap = realMap ?? map
  const segs = quality === 'low' ? 32 : 64

  useFrame((_, dt) => { if (cloudRef.current) cloudRef.current.rotation.y += dt * 0.02 })

  return (
    <group position={[60, 40, -80]} rotation={[0.3, 2.2, 0.15]}>
      <mesh>
        <sphereGeometry args={[8, segs, segs]} />
        <meshStandardMaterial map={earthMap} roughness={0.75} metalness={0} emissiveMap={earthMap} emissive="#ffffff" emissiveIntensity={0.28} />
      </mesh>
      <mesh ref={cloudRef}>
        <sphereGeometry args={[8.12, segs, segs]} />
        <meshStandardMaterial map={cloudMap} transparent depthWrite={false} roughness={1} emissive="#ffffff" emissiveIntensity={0.18} />
      </mesh>
      <mesh scale={1.14}>
        <sphereGeometry args={[8, 48, 48]} />
        <shaderMaterial vertexShader={ATMOS_VERT} fragmentShader={ATMOS_FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
      </mesh>
    </group>
  )
}
