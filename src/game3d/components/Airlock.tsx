// src/game3d/components/Airlock.tsx
// Pressure airlock module: rounded hull, framed door with lit panel, hazard stripe, lamps, base plate.
interface AirlockProps {
  readonly position: readonly [number, number, number]
  readonly highlighted?: boolean
  readonly onClick: () => void
}

export function Airlock({ position, highlighted = false, onClick }: AirlockProps): JSX.Element {
  return (
    <group
      position={[position[0], position[1], position[2]]}
      onClick={onClick}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Base plate */}
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.12, 2.2]} />
        <meshStandardMaterial color="#6b7280" metalness={0.6} roughness={0.6} />
      </mesh>
      {/* Hull: horizontal capsule */}
      <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <capsuleGeometry args={[0.85, 1.4, 12, 32]} />
        <meshStandardMaterial color="#cfd4da" metalness={0.5} roughness={0.42} />
      </mesh>
      {/* Hull bands */}
      {[-0.7, 0, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.86, 0.03, 8, 40]} />
          <meshStandardMaterial color="#4b5563" metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      {/* Door frame + lit panel */}
      <mesh position={[0, 0.95, 0.8]} castShadow>
        <boxGeometry args={[1.05, 1.35, 0.14]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.95, 0.88]}>
        <boxGeometry args={[0.82, 1.1, 0.04]} />
        <meshStandardMaterial color="#1FC8C0" emissive="#1FC8C0" emissiveIntensity={0.7} toneMapped={false} />
      </mesh>
      {/* Hazard stripe above door */}
      <mesh position={[0, 1.78, 0.62]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.04]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.6} />
      </mesh>
      {/* Lamps */}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 1.55, 0.7]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#FDE047" emissive="#FDE047" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      ))}
      {highlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <torusGeometry args={[2.2, 0.14, 8, 40]} />
          <meshStandardMaterial color="#FFB800" emissive="#FFB800" emissiveIntensity={2.0} />
        </mesh>
      )}
    </group>
  )
}
