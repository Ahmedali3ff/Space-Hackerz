// src/game3d/components/KidAstronaut.tsx
// Kid-sized astronaut character with round helmet, colored suit, and animated face emoji.
import { Suspense, useRef } from 'react'
import { useGraphicsStore } from '@store/graphics-store'
import { NasaAstronaut, ModelBoundary } from './NasaAstronaut'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface KidAstronautProps {
  readonly position: readonly [number, number, number]
  readonly name: string
  readonly suitColor: string
  readonly status?: 'happy' | 'worried' | 'scared'
  readonly isPlayer?: boolean
  readonly phaseOffset?: number
}

export function KidAstronaut({
  position,
  name,
  suitColor,
  status = 'happy',
  isPlayer = false,
  phaseOffset = 0,
}: KidAstronautProps): JSX.Element {
  const groupRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Mesh>(null)
  const rightArmRef = useRef<THREE.Mesh>(null)

  const quality = useGraphicsStore((st) => st.quality)
  const useRealModel = quality !== 'low'
  const faceEmoji = status === 'happy' ? '😊' : status === 'worried' ? '😟' : '😱'

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime + phaseOffset
    // Bob up and down
    groupRef.current.position.y = position[1] + Math.sin(t * 1.4) * 0.07
    // Slight sway
    groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.04
    // Arm swing
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(t * 1.4) * 0.3
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = -Math.sin(t * 1.4) * 0.3
    }
  })

  const procedural = (
    <>
      {/* Helmet shell */}
      <mesh position={[0, 1.65, 0]} castShadow>
        <sphereGeometry args={[0.52, 40, 32]} />
        <meshPhysicalMaterial color="#f4f4f2" metalness={0.05} roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
      {/* Neck ring */}
      <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.3, 0.07, 12, 32]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* Gold-tinted reflective visor */}
      <mesh position={[0, 1.68, 0.3]} scale={[1, 0.95, 1]}>
        <sphereGeometry args={[0.4, 32, 24, 0, Math.PI * 2, 0.35, Math.PI * 0.5]} />
        <meshPhysicalMaterial color="#14233b" metalness={1} roughness={0.04} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.6} />
      </mesh>
      {/* Visor rim */}
      <mesh position={[0, 1.68, 0.36]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[0.36, 0.03, 8, 40]} />
        <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Mission patch */}
      <mesh position={[0.28, 1.78, 0.38]} rotation={[0, -0.6, 0]}>
        <circleGeometry args={[0.1, 20]} />
        <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={0.3} />
      </mesh>
      {/* Helmet lamp */}
      <mesh position={[-0.3, 1.85, 0.3]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshStandardMaterial color="#FDE047" emissive="#FDE047" emissiveIntensity={2.5} toneMapped={false} />
      </mesh>

      {/* Torso: rounded, layered suit */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <capsuleGeometry args={[0.36, 0.45, 8, 24]} />
        <meshPhysicalMaterial color={suitColor} metalness={0.05} roughness={0.7} sheen={0.6} sheenColor="#ffffff" />
      </mesh>
      {/* Belt */}
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.35, 0.05, 10, 32]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Chest control box */}
      <mesh position={[0, 1.0, 0.33]}>
        <boxGeometry args={[0.3, 0.2, 0.06]} />
        <meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.0, 0.365]}>
        <circleGeometry args={[0.06, 16]} />
        <meshStandardMaterial color="#1FC8C0" emissive="#1FC8C0" emissiveIntensity={1.2} toneMapped={false} />
      </mesh>

      {/* Life support pack (PLSS) */}
      <mesh position={[0, 0.9, -0.36]} castShadow>
        <boxGeometry args={[0.55, 0.65, 0.24]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[-0.15, 0.9, -0.5]}>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 16]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0.15, 0.9, -0.5]}>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 16]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.0, -0.5]}>
        <cylinderGeometry args={[0.05, 0.05, 0.25, 12]} />
        <meshStandardMaterial color="#1FC8C0" emissive="#1FC8C0" emissiveIntensity={1} toneMapped={false} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.5, 0.88, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.52, 6, 16]} />
        <meshPhysicalMaterial color={suitColor} roughness={0.7} sheen={0.5} sheenColor="#ffffff" />
      </mesh>
      <mesh ref={rightArmRef} position={[0.5, 0.88, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.52, 6, 16]} />
        <meshPhysicalMaterial color={suitColor} roughness={0.7} sheen={0.5} sheenColor="#ffffff" />
      </mesh>
      {/* Wrist rings + gloves */}
      {[-0.5, 0.5].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.12, 0.035, 8, 20]} />
            <meshStandardMaterial color="#9ca3af" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[x, 0.48, 0]} castShadow>
            <sphereGeometry args={[0.14, 20, 16]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Legs and boots */}
      {[-0.2, 0.2].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.26, 0]} castShadow>
            <capsuleGeometry args={[0.13, 0.5, 6, 16]} />
            <meshPhysicalMaterial color={suitColor} roughness={0.7} sheen={0.5} sheenColor="#ffffff" />
          </mesh>
          <mesh position={[x, 0.0, 0.05]} castShadow>
            <boxGeometry args={[0.28, 0.14, 0.42]} />
            <meshStandardMaterial color="#374151" metalness={0.3} roughness={0.8} />
          </mesh>
        </group>
      ))}

    </>
  )

  return (
    <group ref={groupRef} position={[position[0], position[1], position[2]]}>
      {useRealModel ? (
        <ModelBoundary fallback={<group>{procedural}</group>}>
          <Suspense fallback={<group>{procedural}</group>}>
            <NasaAstronaut accent={suitColor} />
          </Suspense>
        </ModelBoundary>
      ) : (
        <group>{procedural}</group>
      )}

      {/* Face emoji inside visor */}
      {!useRealModel && <Html position={[0, 1.68, 0.42]} center distanceFactor={8} zIndexRange={[10, 0]}>
        <div
          style={{
            fontSize: 17,
            pointerEvents: 'none',
            userSelect: 'none',
            lineHeight: 1,
          }}
        >
          {faceEmoji}
        </div>
      </Html>}

      {/* Name tag above helmet */}
      <Html position={[0, 2.45, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
        <div
          style={{
            background: isPlayer ? '#1FC8C0' : 'rgba(10,14,26,0.82)',
            border: isPlayer ? 'none' : '1px solid rgba(255,255,255,0.2)',
            borderRadius: 6,
            padding: '2px 8px',
            color: 'white',
            fontSize: 10,
            fontWeight: 700,
            fontFamily: 'Nunito, sans-serif',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {isPlayer ? `${name} ← YOU` : name}
        </div>
      </Html>
    </group>
  )
}
