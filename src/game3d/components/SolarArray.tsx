// src/game3d/components/SolarArray.tsx
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface SolarArrayProps {
  readonly position: readonly [number, number, number]
  readonly energyPct: number
  readonly status: 'nominal' | 'warning' | 'critical'
  readonly highlighted?: boolean
  readonly onClick: () => void
}

export function SolarArray({
  position,
  energyPct,
  status,
  highlighted = false,
  onClick,
}: SolarArrayProps): JSX.Element {
  const panel1Ref = useRef<THREE.Group>(null)
  const highlightRef = useRef<THREE.Mesh>(null)
  const statusColor =
    status === 'nominal' ? '#1FC8C0' : status === 'warning' ? '#F5A623' : '#EF4444'
  const glowIntensity = (energyPct / 100) * 1.6

  // Slowly track the sun
  useFrame((state) => {
    if (panel1Ref.current) {
      panel1Ref.current.rotation.x =
        Math.PI / 6 + Math.sin(state.clock.elapsedTime * 0.05) * 0.1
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
    <group position={[position[0], position[1] + 1.5, position[2]]}>
      {/* Foundation, mast and tilt frame */}
      <mesh position={[1, -1.4, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.2, 0.2, 0.9]} />
        <meshStandardMaterial color="#6b7280" metalness={0.6} roughness={0.55} />
      </mesh>
      <mesh position={[1, 0.2, -0.05]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 3.2, 12]} />
        <meshStandardMaterial color="#aab2bd" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Panel assembly: frame + 6x4 cells with bus lines */}
      <group ref={panel1Ref} position={[1, 1.9, 0]} rotation={[Math.PI / 6, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.7, 0.08, 2.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.35} />
        </mesh>
        {Array.from({ length: 6 }).flatMap((_, ix) =>
          Array.from({ length: 4 }).map((__, iz) => (
            <mesh key={`${ix}-${iz}`} position={[-1.5 + ix * 0.6, 0.045, -0.82 + iz * 0.55]}>
              <boxGeometry args={[0.54, 0.012, 0.5]} />
              <meshStandardMaterial color="#0f2a63" emissive="#1D4ED8" emissiveIntensity={glowIntensity * 0.35} metalness={0.85} roughness={0.18} />
            </mesh>
          )),
        )}
        {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x) => (
          <mesh key={x} position={[x, 0.052, 0]}>
            <boxGeometry args={[0.012, 0.004, 2.1]} />
            <meshStandardMaterial color="#93C5FD" emissive="#93C5FD" emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      {/* Junction box and cable */}
      <mesh position={[1.5, -1.1, 0.3]} castShadow>
        <boxGeometry args={[0.45, 0.4, 0.3]} />
        <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[2.1, -1.28, 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 8]} />
        <meshStandardMaterial color="#111827" roughness={0.8} />
      </mesh>

      {/* Status ring base */}
      <mesh position={[1, -1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.06, 6, 40]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={1.0}
        />
      </mesh>

      {/* Gold highlight ring */}
      <mesh
        ref={highlightRef}
        position={[1, -1.4, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={highlighted}
      >
        <torusGeometry args={[1.5, 0.1, 8, 32]} />
        <meshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={highlighted ? 1.5 : 0}
          transparent
          opacity={highlighted ? 0.9 : 0}
        />
      </mesh>

      {/* Invisible click target */}
      <mesh
        position={[1, 0.3, 0]}
        onClick={onClick}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto'
        }}
      >
        <boxGeometry args={[5, 4, 3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <Html position={[1, 2.6, 0]} center distanceFactor={16} zIndexRange={[10, 0]}>
        <div className="sh-world-label"
          style={{
            background: 'rgba(10,14,26,0.88)',
            border: `1px solid ${statusColor}`,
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
          ☀️ Solar Array
        </div>
      </Html>
    </group>
  )
}
