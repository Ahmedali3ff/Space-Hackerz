// src/game3d/components/KidAstronaut.tsx
// One shared astronaut rig used by the crew AND the player so every character has the same style.
// Limbs pivot at shoulders/hips; idle breathing + walk cycle are driven by `motionRef` (0 idle, 1 walking).
import { useRef } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface KidAstronautProps {
  readonly position?: readonly [number, number, number]
  readonly name?: string
  readonly suitColor: string
  readonly status?: 'happy' | 'worried' | 'scared'
  readonly isPlayer?: boolean
  readonly phaseOffset?: number
  /** 0 = idle, 1 = walking. When omitted the astronaut idles. */
  readonly motionRef?: MutableRefObject<number>
  /** When true the parent positions the group (player); no bobbing of the root. */
  readonly externalPosition?: boolean
}

const WHITE = '#eceeee'
const GREY = '#8b95a1'
const DARK = '#343c47'

function Limb({ suit, glove, side }: { readonly suit: string; readonly glove: boolean; readonly side: 'arm' | 'leg' }): JSX.Element {
  if (side === 'arm') {
    return (
      <>
        <mesh position={[0, -0.28, 0]} castShadow>
          <capsuleGeometry args={[0.11, 0.38, 6, 16]} />
          <meshPhysicalMaterial color={suit} roughness={0.72} sheen={0.6} sheenColor="#ffffff" />
        </mesh>
        <mesh position={[0, -0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.1, 0.03, 8, 20]} />
          <meshStandardMaterial color={GREY} metalness={0.8} roughness={0.35} />
        </mesh>
        {glove && (
          <mesh position={[0, -0.66, 0]} castShadow>
            <sphereGeometry args={[0.125, 20, 16]} />
            <meshStandardMaterial color={WHITE} roughness={0.55} />
          </mesh>
        )}
      </>
    )
  }
  return (
    <>
      <mesh position={[0, -0.26, 0]} castShadow>
        <capsuleGeometry args={[0.13, 0.34, 6, 16]} />
        <meshPhysicalMaterial color={suit} roughness={0.72} sheen={0.6} sheenColor="#ffffff" />
      </mesh>
      <mesh position={[0, -0.52, 0.05]} castShadow>
        <boxGeometry args={[0.27, 0.16, 0.42]} />
        <meshStandardMaterial color={DARK} metalness={0.3} roughness={0.8} />
      </mesh>
    </>
  )
}

export function KidAstronaut({
  position = [0, 0, 0],
  name,
  suitColor,
  status = 'happy',
  isPlayer = false,
  phaseOffset = 0,
  motionRef,
  externalPosition = false,
}: KidAstronautProps): JSX.Element {
  const rootRef = useRef<THREE.Group>(null)
  const torsoRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const lArm = useRef<THREE.Group>(null)
  const rArm = useRef<THREE.Group>(null)
  const lLeg = useRef<THREE.Group>(null)
  const rLeg = useRef<THREE.Group>(null)
  const walkPhase = useRef(0)

  const faceEmoji = status === 'happy' ? '😊' : status === 'worried' ? '😟' : '😱'
  const statusColor = status === 'happy' ? '#10B981' : status === 'worried' ? '#F59E0B' : '#EF4444'

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + phaseOffset
    const walk = motionRef ? motionRef.current : 0
    walkPhase.current += delta * (6 + walk * 4) * walk
    const w = Math.sin(walkPhase.current)
    const breathe = Math.sin(t * 1.6)

    if (rootRef.current && !externalPosition) {
      rootRef.current.position.y = position[1] + Math.sin(t * 1.2) * 0.03
    }
    if (torsoRef.current) {
      torsoRef.current.scale.set(1 + breathe * 0.012, 1 + breathe * 0.02, 1 + breathe * 0.012)
      torsoRef.current.rotation.z = Math.sin(t * 0.7) * 0.025 * (1 - walk)
      torsoRef.current.position.y = Math.abs(w) * 0.05 * walk
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.5) * 0.18 * (1 - walk)
      headRef.current.rotation.x = Math.sin(t * 0.9) * 0.03
    }
    const idleArm = Math.sin(t * 1.2) * 0.07
    if (lArm.current) lArm.current.rotation.x = walk > 0.01 ? w * 0.7 * walk : idleArm
    if (rArm.current) rArm.current.rotation.x = walk > 0.01 ? -w * 0.7 * walk : -idleArm
    if (lLeg.current) lLeg.current.rotation.x = -w * 0.6 * walk
    if (rLeg.current) rLeg.current.rotation.x = w * 0.6 * walk
  })

  return (
    <group ref={rootRef} position={[position[0], position[1], position[2]]}>
      {/* Legs */}
      <group ref={lLeg} position={[-0.18, 0.62, 0]}><Limb suit={suitColor} glove={false} side="leg" /></group>
      <group ref={rLeg} position={[0.18, 0.62, 0]}><Limb suit={suitColor} glove={false} side="leg" /></group>

      <group ref={torsoRef}>
        {/* Torso */}
        <mesh position={[0, 0.98, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.34, 8, 24]} />
          <meshPhysicalMaterial color={suitColor} roughness={0.7} sheen={0.6} sheenColor="#ffffff" />
        </mesh>
        <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.045, 10, 32]} />
          <meshStandardMaterial color={DARK} metalness={0.5} roughness={0.5} />
        </mesh>
        {/* Chest control box */}
        <mesh position={[0, 1.08, 0.33]}>
          <boxGeometry args={[0.3, 0.2, 0.06]} />
          <meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.08, 0.365]}>
          <circleGeometry args={[0.055, 16]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
        {/* Life support pack */}
        <mesh position={[0, 1.02, -0.38]} castShadow>
          <boxGeometry args={[0.52, 0.62, 0.24]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.45} roughness={0.45} />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 1.02, -0.52]}>
            <cylinderGeometry args={[0.07, 0.07, 0.5, 16]} />
            <meshStandardMaterial color={GREY} metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
        {/* Neck ring */}
        <mesh position={[0, 1.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.06, 12, 28]} />
          <meshStandardMaterial color={GREY} metalness={0.8} roughness={0.35} />
        </mesh>
        {/* Arms */}
        <group ref={lArm} position={[-0.47, 1.2, 0]}><Limb suit={suitColor} glove side="arm" /></group>
        <group ref={rArm} position={[0.47, 1.2, 0]}><Limb suit={suitColor} glove side="arm" /></group>

        {/* Head */}
        <group ref={headRef} position={[0, 1.72, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.5, 40, 32]} />
            <meshPhysicalMaterial color="#f4f4f2" metalness={0.05} roughness={0.38} clearcoat={0.6} clearcoatRoughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.26]} scale={[1, 0.92, 1]}>
            <sphereGeometry args={[0.4, 32, 24, 0, Math.PI * 2, 0.35, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#14233b" metalness={1} roughness={0.04} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0, 0.34]} rotation={[0.2, 0, 0]}>
            <torusGeometry args={[0.35, 0.03, 8, 40]} />
            <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0.27, 0.1, 0.36]} rotation={[0, -0.6, 0]}>
            <circleGeometry args={[0.09, 20]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={0.3} />
          </mesh>
          <mesh position={[-0.3, 0.2, 0.28]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial color="#FDE047" emissive="#FDE047" emissiveIntensity={2.5} toneMapped={false} />
          </mesh>
          {!isPlayer && (
            <Html position={[0, 0, 0.42]} center distanceFactor={8} zIndexRange={[10, 0]}>
              <div style={{ fontSize: 17, pointerEvents: 'none', userSelect: 'none', lineHeight: 1 }}>{faceEmoji}</div>
            </Html>
          )}
        </group>
      </group>

      {isPlayer && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.55, 0.7, 32]} />
          <meshBasicMaterial color="#1FC8C0" transparent opacity={0.6} />
        </mesh>
      )}

      {name !== undefined && (
        <Html position={[0, isPlayer ? 2.95 : 2.55, 0]} center distanceFactor={14} zIndexRange={[10, 0]}>
          <div
            style={{
              background: isPlayer ? '#1FC8C0' : 'rgba(10,14,26,0.82)',
              border: isPlayer ? 'none' : '1px solid rgba(255,255,255,0.2)',
              borderRadius: 6,
              padding: '2px 8px',
              color: isPlayer ? '#04202a' : 'white',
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
      )}
    </group>
  )
}
