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
  /** 概念图缩略，叠在视口角落 */
  conceptUrl?: string | null
  /** 已生成的空间效果，叠在三维视口内预览 */
  effectUrl?: string | null
  /** 视口展示模式 */
  viewMode?: 'structure' | 'effect' | 'split'
  busyLabel?: string | null
  progress?: number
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

export function Space3D({
  conceptUrl,
  effectUrl,
  viewMode = 'structure',
  busyLabel,
  progress = 0,
  ...props
}: Props) {
  const showEffect = (viewMode === 'effect' || viewMode === 'split') && !!effectUrl
  const showStructure = viewMode === 'structure' || viewMode === 'split' || !effectUrl

  return (
    <div className={`space3d-wrap panel mode-${viewMode}`}>
      {showStructure && (
        <div className={`space3d-canvas ${showEffect ? 'half' : 'full'}`}>
          <Canvas shadows dpr={[1, 1.75]}>
            <Scene {...props} />
          </Canvas>
          <p className="space3d-hint muted">拖动旋转 · 双指缩放 · 点击房间选中</p>
          {conceptUrl && !showEffect && (
            <div className="concept-badge">
              <img src={conceptUrl} alt="概念图" />
              <span>概念图</span>
            </div>
          )}
        </div>
      )}

      {showEffect && effectUrl && (
        <div className={`space3d-effect ${showStructure ? 'half' : 'full'}`}>
          <img src={effectUrl} alt="空间效果" />
          <div className="effect-caption">
            <strong>三维空间 · 配置后效果</strong>
            <span>已锁定扫描尺寸</span>
          </div>
          {conceptUrl && (
            <div className="concept-badge bottom">
              <img src={conceptUrl} alt="概念图" />
              <span>概念 → 效果</span>
            </div>
          )}
        </div>
      )}

      {busyLabel && (
        <div className="space3d-busy">
          <p>{busyLabel}</p>
          <div className="busy-meter">
            <div style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <style>{`
        .space3d-wrap {
          position: relative;
          height: min(52vh, 420px);
          overflow: hidden;
          display: flex;
          gap: 0;
          padding: 0;
        }
        .space3d-wrap.mode-split {
          flex-direction: column;
        }
        @media (min-width: 380px) {
          .space3d-wrap.mode-split {
            flex-direction: row;
          }
        }
        .space3d-canvas, .space3d-effect {
          position: relative;
          flex: 1;
          min-height: 0;
          overflow: hidden;
        }
        .space3d-canvas.full, .space3d-effect.full {
          width: 100%;
          height: 100%;
        }
        .space3d-canvas canvas {
          width: 100% !important;
          height: 100% !important;
        }
        .space3d-effect img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .space3d-hint {
          position: absolute;
          left: 10px;
          bottom: 10px;
          margin: 0;
          padding: 4px 8px;
          border-radius: 8px;
          background: rgba(244, 240, 232, 0.82);
          font-size: .72rem;
          z-index: 2;
        }
        .concept-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 3;
          width: 72px;
          border-radius: 10px;
          overflow: hidden;
          border: 2px solid #fff;
          box-shadow: 0 6px 16px rgba(26,28,25,.25);
          background: #fff;
        }
        .concept-badge.bottom {
          top: auto;
          bottom: 10px;
          right: 10px;
        }
        .concept-badge img {
          width: 100%;
          height: 52px;
          object-fit: cover;
          display: block;
        }
        .concept-badge span {
          display: block;
          text-align: center;
          font-size: .65rem;
          font-weight: 700;
          padding: 3px 4px;
          color: var(--accent);
        }
        .effect-caption {
          position: absolute;
          left: 10px;
          top: 10px;
          z-index: 2;
          padding: 6px 10px;
          border-radius: 10px;
          background: rgba(26,28,25,.72);
          color: #f4f0e8;
          display: grid;
          gap: 2px;
        }
        .effect-caption strong { font-size: .78rem; }
        .effect-caption span { font-size: .68rem; opacity: .85; }
        .space3d-busy {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 14px;
          z-index: 5;
          padding: 10px 12px;
          border-radius: 12px;
          background: rgba(26,28,25,.82);
          color: #f4f0e8;
        }
        .space3d-busy p {
          margin: 0 0 8px;
          font-size: .82rem;
        }
        .busy-meter {
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,.2);
          overflow: hidden;
        }
        .busy-meter > div {
          height: 100%;
          background: linear-gradient(90deg, #2f6b5a, #c4783a);
          transition: width .2s ease;
        }
      `}</style>
    </div>
  )
}
