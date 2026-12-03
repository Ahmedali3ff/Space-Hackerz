// src/game3d/components/BaseProps.tsx
// Small set dressing: flag, supply crates, lamp posts, scattered pebbles (instanced).
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { makeRng } from '../procedural-terrain'

const LAMPS: ReadonlyArray<readonly [number, number]> = [[-4, 4.5], [4.2, 5.2], [-1.5, -6.5], [8, -1]]

function Lamp({ x, z }: { readonly x: number; readonly z: number }): JSX.Element {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.2, 0.26, 0.12, 14]} /><meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.5} /></mesh>
      <mesh position={[0, 0.85, 0]} castShadow><cylinderGeometry args={[0.04, 0.05, 1.6, 8]} /><meshStandardMaterial color="#aab2bd" metalness={0.75} roughness={0.35} /></mesh>
      <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.16, 0.1, 0.12, 14]} /><meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 1.62, 0]}><sphereGeometry args={[0.11, 14, 10]} /><meshStandardMaterial color="#fde68a" emissive="#fde68a" emissiveIntensity={2.2} toneMapped={false} /></mesh>
    </group>
  )
}

function Pebbles({ count }: { readonly count: number }): JSX.Element {
  const ref = useRef<THREE.InstancedMesh>(null)
  const data = useMemo(() => {
    const rng = makeRng(99)
    return Array.from({ length: count }, () => {
      const a = rng() * Math.PI * 2
      const r = 5 + rng() * 22
      return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.8, s: 0.05 + rng() * 0.16, ry: rng() * 6, sy: 0.5 + rng() * 0.5 }
    })
  }, [count])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m || typeof m.setMatrixAt !== 'function') return
    const o = new THREE.Object3D()
    data.forEach((d, i) => {
      o.position.set(d.x, d.s * 0.3, d.z)
      o.rotation.set(0, d.ry, 0)
      o.scale.set(d.s, d.s * d.sy, d.s)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }, [data])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow receiveShadow>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#8d8a86" roughness={0.95} flatShading />
    </instancedMesh>
  )
}

export function BaseProps({ pebbleCount }: { readonly pebbleCount: number }): JSX.Element {
  return (
    <group>
      {LAMPS.map(([x, z]) => <Lamp key={`${x}${z}`} x={x} z={z} />)}
      {/* Flag */}
      <group position={[3.6, 0, 7.2]}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.18, 0.22, 0.1, 12]} /><meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.5} /></mesh>
        <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 2.4, 8]} /><meshStandardMaterial color="#d1d5db" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0.45, 2.0, 0]}><planeGeometry args={[0.9, 0.55]} /><meshStandardMaterial color="#1FC8C0" side={THREE.DoubleSide} roughness={0.8} /></mesh>
        <mesh position={[0.2, 2.0, 0.003]}><circleGeometry args={[0.13, 20]} /><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      </group>
      {/* Supply crates */}
      <group position={[-3.4, 0, 7.4]}>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 0.6, 0.8]} /><meshStandardMaterial color="#9ca3af" metalness={0.4} roughness={0.55} /></mesh>
        <mesh position={[0.15, 0.85, 0.05]} rotation={[0, 0.4, 0]} castShadow><boxGeometry args={[0.6, 0.5, 0.6]} /><meshStandardMaterial color="#f59e0b" metalness={0.3} roughness={0.6} /></mesh>
        <mesh position={[0, 0.3, 0.405]}><boxGeometry args={[0.5, 0.08, 0.01]} /><meshStandardMaterial color="#1f2937" /></mesh>
      </group>
      <Pebbles count={pebbleCount} />
    </group>
  )
}
