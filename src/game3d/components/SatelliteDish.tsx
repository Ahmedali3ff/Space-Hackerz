// src/game3d/components/SatelliteDish.tsx
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface SatelliteDishProps {
  readonly position: readonly [number, number, number]
  readonly highlighted?: boolean
  readonly onClick: () => void
}

export function SatelliteDish({ position, highlighted = false, onClick }: SatelliteDishProps): JSX.Element {
  const dishRef = useRef<THREE.Group>(null)
  const highlightRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (dishRef.current) {
      dishRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.4
    }
    if (highlightRef.current) {
      const mat = highlightRef.current.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = highlighted
        ? 1.5 + Math.sin(state.clock.elapsedTime * 5) * 1.2
        : 0
      highlightRef.current.visible = highlighted
      if (highlighted) {
        highlightRef.current.rotation.z += 0.04
      }
    }
  })

  return (
    <group position={[position[0], position[1] + 1.75, position[2]]}>
      {/* Foundation + mast */}
      <mesh position={[0, -1.6, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.55, 0.7, 0.3, 20]} />
        <meshStandardMaterial color="#6b7280" metalness={0.6} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 3.4, 12]} />
        <meshStandardMaterial color="#aab2bd" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Equipment box and cable */}
      <mesh position={[0.35, -1.2, 0.2]} castShadow>
        <boxGeometry args={[0.4, 0.5, 0.35]} />
        <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0.6, -1.45, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.8, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.8} />
      </mesh>
      {/* Yoke */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[0.7, 0.12, 0.2]} />
        <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.4} />
      </mesh>

      {/* Dish assembly: concave parabolic dish facing up and forward, feed horn on struts */}
      <group
        ref={dishRef}
        position={[0, 2.35, 0]}
        onClick={onClick}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = 'auto' }}
      >
        <group rotation={[-0.95, 0, 0]}>
          <mesh scale={[1, -0.3, 1]} castShadow receiveShadow>
            <sphereGeometry args={[1.3, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#eef0f2" metalness={0.45} roughness={0.38} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.3, 0.04, 8, 48]} />
            <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[Math.cos((i * 2 * Math.PI) / 3) * 0.55, 0.45, Math.sin((i * 2 * Math.PI) / 3) * 0.55]} rotation={[Math.sin((i * 2 * Math.PI) / 3) * 0.75, 0, -Math.cos((i * 2 * Math.PI) / 3) * 0.75]}>
              <cylinderGeometry args={[0.018, 0.018, 1.0, 6]} />
              <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.88, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 0.22, 12]} />
            <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.0, 0]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Gold highlight ring */}
      <mesh
        ref={highlightRef}
        position={[0, -1.7, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={highlighted}
      >
        <torusGeometry args={[1.4, 0.1, 8, 32]} />
        <meshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={highlighted ? 1.5 : 0}
          transparent
          opacity={highlighted ? 0.9 : 0}
        />
      </mesh>

      <Html position={[0, 3.6, 0]} center distanceFactor={16} zIndexRange={[10, 0]}>
        <div className="sh-world-label"
          style={{
            background: 'rgba(10,14,26,0.88)',
            border: '1px solid #1FC8C0',
            borderRadius: 8,
            padding: '3px 10px',
            color: 'white',
            fontSize: 11,
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          📡 Comms Tower
        </div>
      </Html>
    </group>
  )
}
