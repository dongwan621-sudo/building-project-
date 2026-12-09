import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { ROOM_COLORS } from '../data/demoFloorPlan'
import type { FloorPlan, Room } from '../types'

interface Props {
  plan: FloorPlan
  selectedRoomId: string | null
  onSelectRoom?: (id: string) => void
}

function roomShape(room: Room) {
  const shape = new THREE.Shape()
  room.polygon.forEach((p, i) => {
    if (i === 0) shape.moveTo(p.x, p.y)
    else shape.lineTo(p.x, p.y)
  })
  shape.closePath()
  return shape
}

function RoomMesh({
  room,
  height,
  selected,
  onSelect,
}: {
  room: Room
  height: number
  selected: boolean
  onSelect?: () => void
}) {
  const geometry = useMemo(() => {
    const shape = roomShape(room)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
    })
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [room, height])

  const color = ROOM_COLORS[room.type] ?? '#ccc'

  return (
    <mesh
      geometry={geometry}
      position={[0, 0.01, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect?.()
      }}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={color}
        roughness={0.72}
        metalness={0.05}
        transparent
        opacity={selected ? 0.95 : 0.78}
        emissive={selected ? '#2f6b5a' : '#000000'}
        emissiveIntensity={selected ? 0.12 : 0}
      />
    </mesh>
  )
}

function Walls({ plan }: { plan: FloorPlan }) {
  return (
    <group>
      {plan.walls.map((wall) => {
        const dx = wall.to.x - wall.from.x
        const dy = wall.to.y - wall.from.y
        const len = Math.hypot(dx, dy)
        const angle = Math.atan2(dy, dx)
        const midX = (wall.from.x + wall.to.x) / 2
        const midZ = (wall.from.y + wall.to.y) / 2
        return (
          <mesh
            key={wall.id}
            position={[midX, plan.ceilingHeightM / 2, midZ]}
            rotation={[0, -angle, 0]}
            castShadow
          >
            <boxGeometry args={[len, plan.ceilingHeightM, wall.thickness]} />
            <meshStandardMaterial color="#f0ebe2" roughness={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

function Scene({ plan, selectedRoomId, onSelectRoom }: Props) {
  const center = useMemo(() => {
    const xs = plan.rooms.flatMap((r) => r.polygon.map((p) => p.x))
    const ys = plan.rooms.flatMap((r) => r.polygon.map((p) => p.y))
    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      z: (Math.min(...ys) + Math.max(...ys)) / 2,
    }
  }, [plan])

  return (
    <>
      <color attach="background" args={['#d8d2c4']} />
      <ambientLight intensity={0.55} />
      <directionalLight
        castShadow
        position={[8, 14, 6]}
        intensity={1.15}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <hemisphereLight args={['#f5efe4', '#8a8578', 0.35]} />

      <group position={[-center.x, 0, -center.z]}>
        {plan.rooms.map((room) => (
          <RoomMesh
            key={room.id}
            room={room}
            height={0.08}
            selected={room.id === selectedRoomId}
            onSelect={() => onSelectRoom?.(room.id)}
          />
        ))}
        <Walls plan={plan} />
      </group>

      <ContactShadows
        position={[0, 0, 0]}
        opacity={0.35}
        scale={28}
        blur={2.2}
        far={8}
      />

      <PerspectiveCamera makeDefault position={[10, 10, 10]} fov={42} />
      <OrbitControls
        enablePan
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={6}
        maxDistance={24}
        target={[0, 0.8, 0]}
      />
    </>
  )
}

export function Space3D(props: Props) {
  return (
    <div className="space3d-wrap panel">
      <Canvas shadows dpr={[1, 1.75]}>
        <Scene {...props} />
      </Canvas>
      <p className="space3d-hint muted">拖动旋转 · 双指缩放 · 点击房间选中</p>
      <style>{`
        .space3d-wrap {
          position: relative;
          height: min(52vh, 420px);
          overflow: hidden;
        }
        .space3d-wrap canvas {
          width: 100% !important;
          height: 100% !important;
          border-radius: 16px;
        }
        .space3d-hint {
          position: absolute;
          left: 12px;
          bottom: 10px;
          margin: 0;
          padding: 4px 8px;
          border-radius: 8px;
          background: rgba(244, 240, 232, 0.82);
        }
      `}</style>
    </div>
  )
}
