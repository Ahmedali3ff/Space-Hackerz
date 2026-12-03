// src/game3d/components/NasaAstronaut.tsx
// Real NASA astronaut mesh (public/assets/real/astronaut.glb, see CREDITS.md). Lazy loaded.
import { Component, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export const ASTRONAUT_URL = '/assets/real/astronaut.glb'
const DRACO_PATH = '/assets/real/draco/'
const TARGET_HEIGHT = 1.9

export function NasaAstronaut({ accent }: { readonly accent: string }): JSX.Element {
  const gltf = useGLTF(ASTRONAUT_URL, DRACO_PATH) as unknown as { scene: THREE.Object3D }
  const { object, scale, offset } = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) { mesh.castShadow = true; mesh.receiveShadow = true }
    })
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = TARGET_HEIGHT / Math.max(size.y, 0.0001)
    return { object: clone, scale: s, offset: new THREE.Vector3(-center.x * s, -box.min.y * s - 0.12, -center.z * s) }
  }, [gltf.scene])
  return (
    <group>
      <group position={offset} scale={scale} rotation={[0, 0, 0]}>
        <primitive object={object} />
      </group>
      {/* crew colour ring at the feet */}
      <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.05, 8, 32]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} toneMapped={false} />
      </mesh>
    </group>
  )
}

interface BoundaryProps { readonly fallback: ReactNode; readonly children: ReactNode }
export class ModelBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true } }
  render(): ReactNode { return this.state.failed ? this.props.fallback : this.props.children }
}
