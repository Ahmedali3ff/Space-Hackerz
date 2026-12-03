// src/game3d/components/HabitatWorld.tsx
// Main React Three Fiber Canvas scene — full 3D habitat world.
// Features: real WASD/arrow key + joystick player movement, third-person camera,
//           building proximity detection, challenge highlight rings.

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Sparkles, Environment, Lightformer } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping, HueSaturation, BrightnessContrast } from '@react-three/postprocessing'
import { useGraphicsStore } from '@store/graphics-store'
import { QUALITY_PRESETS } from '../quality'
import { Suspense, useRef, useState, useEffect } from 'react'
import * as THREE from 'three'

import { LunarTerrain } from './LunarTerrain'
import { MarsTerrain } from './MarsTerrain'
import { HabitatDome } from './HabitatDome'
import { SolarArray } from './SolarArray'
import { SatelliteDish } from './SatelliteDish'
import { PowerGenerator } from './PowerGenerator'
import { KidAstronaut } from './KidAstronaut'
import { EarthInSky } from './EarthInSky'
import { FacilityUnit } from './FacilityUnit'
import { Airlock } from './Airlock'
import { BaseProps } from './BaseProps'
import type { ResourceSnapshot } from '@simulation/types'
import { useGameplaySettingsStore } from '@store/gameplay-settings-store'
import { normalizeKey } from '@/player-control/keybindings'

// ── Building definitions (position + id) ──────────────────────────────────────
const BUILDING_POSITIONS: Record<string, [number, number, number]> = {
  'life-support':   [-6, 0, -4],
  'command-center': [0, 0, -5],
  'water-recycling':[10, 0, 0],
  'greenhouse':     [-6, 0, 4],
  'solar-panels':   [-11, 0, 0],
  'power-room':     [6, 0, -4],
  'communications': [6, 0, 4],
  'airlock':        [0, 0, 6],
}
const INTERACTION_RADIUS = 4.5

// ── Props ──────────────────────────────────────────────────────────────────────
export interface HabitatWorldProps {
  readonly planetId: 'moon' | 'mars'
  readonly resources: ResourceSnapshot
  readonly initialResources: ResourceSnapshot
  readonly crewStatus: 'happy' | 'worried' | 'scared'
  readonly commanderName: string
  readonly highlightedBuildingId?: string | null
  readonly joystickDir?: { x: number; y: number }  // -1 to 1 from virtual joystick
  readonly onBuildingClick: (buildingId: string) => void
  readonly onNearBuilding?: (buildingId: string | null) => void  // proximity callback
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function getStatus(value: number, max: number): 'nominal' | 'warning' | 'critical' {
  const pct = max > 0 ? value / max : 0
  if (pct < 0.15) return 'critical'
  if (pct < 0.35) return 'warning'
  return 'nominal'
}

// ── Player controller — handles movement + camera follow ─────────────────────
interface PlayerControllerProps {
  readonly joystickDir?: { x: number; y: number }
  readonly onPositionChange: (pos: THREE.Vector3) => void
  readonly onNearBuilding: (id: string | null) => void
  readonly status: 'happy' | 'worried' | 'scared'
  readonly name: string
}

function PlayerController({ joystickDir, onPositionChange, onNearBuilding, status, name }: PlayerControllerProps) {
  const groupRef = useRef<THREE.Group>(null)
  const motionRef = useRef(0)
  const pos = useRef(new THREE.Vector3(1, 0, 3))
  const vel = useRef(new THREE.Vector3())
  const facing = useRef(0) // Y rotation
  const keysRef = useRef<Set<string>>(new Set())
  const lastNearRef = useRef<string | null>(null)
  const lookYawRef = useRef(0)
  const lookPitchRef = useRef(0.2)
  const lookDragRef = useRef(false)
  const { camera } = useThree()

  const SPEED = 6
  const CAMERA_DISTANCE = 10
  const CAMERA_HEIGHT = 6

  // Keyboard listeners
  useEffect(() => {
    const down = (e: KeyboardEvent) => { keysRef.current.add(normalizeKey(e.key)) }
    const up   = (e: KeyboardEvent) => { keysRef.current.delete(normalizeKey(e.key)) }
    const mouseDown = (e: MouseEvent): void => { if (e.button === 0) lookDragRef.current = true }
    const mouseUp = (): void => { lookDragRef.current = false }
    const mouseMove = (e: MouseEvent): void => {
      if (!lookDragRef.current) return
      lookYawRef.current -= e.movementX * 0.006
      lookPitchRef.current = Math.max(-0.25, Math.min(0.65, lookPitchRef.current - e.movementY * 0.004))
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup',   up)
    window.addEventListener('mousedown', mouseDown)
    window.addEventListener('mouseup', mouseUp)
    window.addEventListener('mousemove', mouseMove)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('mousedown', mouseDown); window.removeEventListener('mouseup', mouseUp); window.removeEventListener('mousemove', mouseMove) }
  }, [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const keys = keysRef.current

    // Compute movement direction from keyboard + joystick
    let dx = 0
    let dz = 0

    // Remappable movement keys (arrow keys always work as a secondary).
    const bindings = useGameplaySettingsStore.getState().keyBindings
    if (keys.has(bindings.moveUp) || keys.has('arrowup'))    dz -= 1
    if (keys.has(bindings.moveDown) || keys.has('arrowdown'))  dz += 1
    if (keys.has(bindings.moveLeft) || keys.has('arrowleft'))  dx -= 1
    if (keys.has(bindings.moveRight) || keys.has('arrowright')) dx += 1

    // Virtual joystick input
    if (joystickDir) {
      dx += joystickDir.x
      dz += joystickDir.y
    }

    const isMoving = dx !== 0 || dz !== 0

    if (isMoving) {
      // Normalise diagonal
      const len = Math.sqrt(dx * dx + dz * dz)
      dx /= len; dz /= len

      // Movement is relative to the camera direction; mouse controls the look.
      const localX = dx
      const localZ = dz
      dx = localX * Math.cos(lookYawRef.current) + localZ * Math.sin(lookYawRef.current)
      dz = -localX * Math.sin(lookYawRef.current) + localZ * Math.cos(lookYawRef.current)
      facing.current = Math.atan2(dx, dz)
      groupRef.current.rotation.y = facing.current

      // Move
      vel.current.set(dx * SPEED * delta, 0, dz * SPEED * delta)
      pos.current.add(vel.current)

      // World bounds clamp
      pos.current.x = Math.max(-18, Math.min(18, pos.current.x))
      pos.current.z = Math.max(-14, Math.min(14, pos.current.z))

    }
    motionRef.current += ((isMoving ? 1 : 0) - motionRef.current) * Math.min(1, delta * 10)

    // Apply position to group
    groupRef.current.position.set(pos.current.x, 0, pos.current.z)

    // Bob y slightly
    groupRef.current.position.y = 0

    // Third-person camera follow
    const behind = new THREE.Vector3(
      Math.sin(lookYawRef.current) * CAMERA_DISTANCE,
      CAMERA_HEIGHT + lookPitchRef.current * 4,
      Math.cos(lookYawRef.current) * CAMERA_DISTANCE,
    )
    const targetCamPos = pos.current.clone().add(behind)
    camera.position.lerp(targetCamPos, 0.08)
    const lookTarget = pos.current.clone().add(new THREE.Vector3(0, 1.5 + lookPitchRef.current * 2, 0))
    camera.lookAt(lookTarget)

    // Notify parent of position
    onPositionChange(pos.current.clone())

    // Proximity detection
    let nearest: string | null = null
    let nearestDist = INTERACTION_RADIUS
    for (const [id, bpos] of Object.entries(BUILDING_POSITIONS)) {
      const dist = Math.sqrt(
        (pos.current.x - bpos[0]) ** 2 + (pos.current.z - bpos[2]) ** 2
      )
      if (dist < nearestDist) { nearestDist = dist; nearest = id }
    }
    if (nearest !== lastNearRef.current) {
      lastNearRef.current = nearest
      onNearBuilding(nearest)
    }
  })

  return (
    <group ref={groupRef} position={[1, 0, 3]}>
      <KidAstronaut suitColor="#2563EB" name={name} status={status} isPlayer motionRef={motionRef} externalPosition />
    </group>
  )
}

// ── Inner scene ────────────────────────────────────────────────────────────────
function SceneContent({
  planetId, resources, initialResources, crewStatus, commanderName,
  onBuildingClick, highlightedId, joystickDir, onNearBuilding,
}: HabitatWorldProps & {
  readonly highlightedId: string | null | undefined
  readonly joystickDir: { x: number; y: number }
  readonly onNearBuilding: (id: string | null) => void
}): JSX.Element {
  const oxygenStatus = getStatus(resources.oxygen_kg, initialResources.oxygen_kg)
  const energyStatus = getStatus(resources.energy_kWh, initialResources.energy_kWh)
  const energyPct    = initialResources.energy_kWh > 0
    ? (resources.energy_kWh / initialResources.energy_kWh) * 100 : 50

  const [, setPlayerPos] = useState(new THREE.Vector3(1, 0, 3))
  const quality = QUALITY_PRESETS[useGraphicsStore((s) => s.quality)]

  return (
    <>
      {/* Lighting: low sun for long shadows, hemisphere fill, procedural reflections */}
      <hemisphereLight args={[planetId === 'mars' ? '#ffd2a8' : '#cfd8ff', planetId === 'mars' ? '#4a2312' : '#1a1b22', planetId === 'mars' ? 0.45 : 0.3]} />
      <directionalLight
        position={[42, 34, 18]}
        intensity={planetId === 'mars' ? 2.1 : 3.0}
        color={planetId === 'mars' ? '#ffc58a' : '#fff6ea'}
        castShadow
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-30, 20, -30]} intensity={0.25} color={planetId === 'mars' ? '#ff6633' : '#4466ff'} />
      <Environment resolution={64} background={false}>
        <Lightformer form="rect" intensity={planetId === 'mars' ? 2.2 : 3} color={planetId === 'mars' ? '#ffb27a' : '#ffffff'} position={[8, 10, 6]} scale={[14, 6, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#8fb4ff" position={[-10, 6, -8]} scale={[12, 5, 1]} />
        <Lightformer form="ring" intensity={0.5} color="#ffffff" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={10} />
      </Environment>
      {planetId === 'mars' && <fog attach="fog" args={['#8a4a2a', 40, 150]} />}

      {quality.postProcessing && (
        <EffectComposer multisampling={quality === QUALITY_PRESETS.low ? 0 : 4}>
          {quality.bloom ? <Bloom intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur /> : <></>}
          <HueSaturation hue={0} saturation={planetId === 'mars' ? 0.12 : 0.06} />
          <BrightnessContrast brightness={0.02} contrast={0.12} />
          <Vignette eskil={false} offset={0.25} darkness={0.55} />
          <ToneMapping />
        </EffectComposer>
      )}

      {/* Sky */}
      <Stars radius={200} depth={80} count={4000} factor={4} fade speed={0.5} />
      <Stars radius={150} depth={40} count={600} factor={7} saturation={0.6} fade speed={0.2} />
      <mesh position={[126, 102, 54]}>
        <sphereGeometry args={[7, 24, 24]} />
        <meshBasicMaterial color={planetId === 'mars' ? '#ffd9a8' : '#fffaf0'} toneMapped={false} />
      </mesh>
      {planetId === 'moon' && <EarthInSky />}
      {planetId === 'mars' && (
        <mesh>
          <sphereGeometry args={[95, 32, 32]} />
          <meshBasicMaterial color="#92400E" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      )}
      {planetId === 'mars' && (
        quality.dust > 0 ? <Sparkles count={quality.dust} scale={40} size={2.2} speed={0.3} color="#f59e0b" opacity={0.4} /> : null
      )}

      {/* Terrain */}
      {planetId === 'moon' ? <LunarTerrain /> : <MarsTerrain />}

      {/* Habitat domes */}
      <HabitatDome position={[-6, 0, -4]} name="Life Support" status={oxygenStatus} color="#E0F2FE"
        highlighted={highlightedId === 'life-support'} onClick={() => onBuildingClick('life-support')} />
      <HabitatDome position={[0, 0, -5]} name="Command Center" status="nominal" color="#F0FDF4"
        highlighted={highlightedId === 'command-center'} onClick={() => onBuildingClick('command-center')} />
      <FacilityUnit position={[10, 0, 0]} kind="water" highlighted={highlightedId === 'water-recycling'} onClick={() => onBuildingClick('water-recycling')} />
      <FacilityUnit position={[-6, 0, 4]} kind="greenhouse" highlighted={highlightedId === 'greenhouse'} onClick={() => onBuildingClick('greenhouse')} />

      {/* Special buildings */}
      <SolarArray position={[-11, 0, 0]} energyPct={energyPct} status={energyStatus}
        highlighted={highlightedId === 'solar-panels'} onClick={() => onBuildingClick('solar-panels')} />
      <PowerGenerator position={[6, 0, -4]} energyPct={energyPct} status={energyStatus}
        highlighted={highlightedId === 'power-room'} onClick={() => onBuildingClick('power-room')} />
      <SatelliteDish position={[6, 0, 4]}
        highlighted={highlightedId === 'communications'} onClick={() => onBuildingClick('communications')} />

      <BaseProps pebbleCount={quality.dust > 0 ? 160 : 60} />

      {/* Airlock */}
      <Airlock position={[0, 0, 6]} highlighted={highlightedId === 'airlock'} onClick={() => onBuildingClick('airlock')} />

      {/* Connecting tunnels */}
      <mesh position={[-3, 0.2, -4.5]} rotation={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 4, 8]} />
        <meshStandardMaterial color="#9CA3AF" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[3, 0.2, -4.5]} rotation={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 4, 8]} />
        <meshStandardMaterial color="#9CA3AF" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Player-controlled commander */}
      <PlayerController
        joystickDir={joystickDir}
        onPositionChange={setPlayerPos}
        onNearBuilding={onNearBuilding}
        status={crewStatus}
        name={commanderName || 'Commander'}
      />

      {/* NPC crew members */}
      <KidAstronaut position={[-2, 0, 2]} name="Engineer" suitColor="#7C3AED" status={crewStatus} phaseOffset={1} />
      <KidAstronaut position={[2.5, 0, -1]} name="Scientist" suitColor="#059669" status={crewStatus} phaseOffset={2} />
    </>
  )
}

// ── Main export ────────────────────────────────────────────────────────────────
export function HabitatWorld(props: HabitatWorldProps): JSX.Element {
  const dpr = QUALITY_PRESETS[useGraphicsStore((s) => s.quality)].dpr
  return (
    <Canvas
      camera={{ position: [0, 12, 22], fov: 58 }}
      shadows
      dpr={[dpr[0], dpr[1]]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', background: props.planetId === 'mars' ? '#1a0808' : '#050810' }}
    >
      <Suspense fallback={null}>
        <SceneContent
          {...props}
          highlightedId={props.highlightedBuildingId ?? null}
          joystickDir={props.joystickDir ?? { x: 0, y: 0 }}
          onNearBuilding={props.onNearBuilding ?? (() => {})}
        />
      </Suspense>
    </Canvas>
  )
}
