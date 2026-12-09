import { ROOM_COLORS } from '../data/demoFloorPlan'
import type { FloorPlan } from '../types'

interface Props {
  plan: FloorPlan
  selectedRoomId: string | null
  onSelectRoom?: (id: string) => void
  interactive?: boolean
}

function polyPoints(points: { x: number; y: number }[], scale: number, flipY: number) {
  return points.map((p) => `${p.x * scale},${(flipY - p.y) * scale}`).join(' ')
}

export function CadFloorPlan({
  plan,
  selectedRoomId,
  onSelectRoom,
  interactive = true,
}: Props) {
  const scale = plan.scale
  const maxX = Math.max(...plan.rooms.flatMap((r) => r.polygon.map((p) => p.x)))
  const maxY = Math.max(...plan.rooms.flatMap((r) => r.polygon.map((p) => p.y)))
  const pad = 40
  const width = maxX * scale + pad * 2
  const height = maxY * scale + pad * 2

  return (
    <div className="cad-wrap panel">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="cad-svg"
        role="img"
        aria-label={plan.name}
      >
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(26,28,25,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={width} height={height} fill="url(#grid)" />

        <g transform={`translate(${pad}, ${pad})`}>
          {plan.rooms.map((room) => {
            const selected = room.id === selectedRoomId
            return (
              <g key={room.id}>
                <polygon
                  points={polyPoints(room.polygon, scale, maxY)}
                  fill={ROOM_COLORS[room.type] ?? '#ccc'}
                  fillOpacity={selected ? 0.95 : 0.72}
                  stroke={selected ? '#1a1c19' : 'rgba(26,28,25,0.35)'}
                  strokeWidth={selected ? 2.4 : 1.2}
                  className={interactive ? 'cad-room' : undefined}
                  onClick={() => interactive && onSelectRoom?.(room.id)}
                />
                <text
                  x={
                    (room.polygon.reduce((s, p) => s + p.x, 0) / room.polygon.length) *
                    scale
                  }
                  y={
                    (maxY -
                      room.polygon.reduce((s, p) => s + p.y, 0) / room.polygon.length) *
                      scale -
                    6
                  }
                  textAnchor="middle"
                  className="cad-label"
                >
                  {room.name}
                </text>
                <text
                  x={
                    (room.polygon.reduce((s, p) => s + p.x, 0) / room.polygon.length) *
                    scale
                  }
                  y={
                    (maxY -
                      room.polygon.reduce((s, p) => s + p.y, 0) / room.polygon.length) *
                      scale +
                    12
                  }
                  textAnchor="middle"
                  className="cad-dim"
                >
                  {room.areaSqm.toFixed(1)}㎡
                </text>
              </g>
            )
          })}

          {plan.walls.map((wall) => (
            <line
              key={wall.id}
              x1={wall.from.x * scale}
              y1={(maxY - wall.from.y) * scale}
              x2={wall.to.x * scale}
              y2={(maxY - wall.to.y) * scale}
              stroke="#1a1c19"
              strokeWidth={wall.thickness * scale}
              strokeLinecap="square"
              opacity={0.85}
            />
          ))}

          {plan.dimensions.map((d) => {
            const horizontal = Math.abs(d.from.y - d.to.y) < 0.01
            if (horizontal) {
              const y = (maxY - d.from.y) * scale - d.offset * scale
              return (
                <g key={d.id} className="cad-dimension">
                  <line
                    x1={d.from.x * scale}
                    y1={y}
                    x2={d.to.x * scale}
                    y2={y}
                    stroke="#2f6b5a"
                    strokeWidth="1.2"
                  />
                  <text
                    x={((d.from.x + d.to.x) / 2) * scale}
                    y={y - 4}
                    textAnchor="middle"
                    className="cad-dim-text"
                  >
                    {d.label}
                  </text>
                </g>
              )
            }
            const x = d.from.x * scale + d.offset * scale
            return (
              <g key={d.id} className="cad-dimension">
                <line
                  x1={x}
                  y1={(maxY - d.from.y) * scale}
                  x2={x}
                  y2={(maxY - d.to.y) * scale}
                  stroke="#2f6b5a"
                  strokeWidth="1.2"
                />
                <text
                  x={x - 6}
                  y={((maxY - d.from.y + maxY - d.to.y) / 2) * scale}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="cad-dim-text"
                  transform={`rotate(-90 ${x - 6} ${((maxY - d.from.y + maxY - d.to.y) / 2) * scale})`}
                >
                  {d.label}
                </text>
              </g>
            )
          })}
        </g>
      </svg>
      <style>{`
        .cad-wrap { overflow: hidden; padding: 8px; }
        .cad-svg { width: 100%; height: auto; display: block; border-radius: 12px; background: #f7f3ea; }
        .cad-room { cursor: pointer; transition: fill-opacity .2s ease; }
        .cad-room:hover { fill-opacity: 1; }
        .cad-label { font-size: 11px; font-weight: 600; fill: #1a1c19; pointer-events: none; }
        .cad-dim { font-size: 9px; fill: #5c6158; pointer-events: none; }
        .cad-dim-text { font-size: 9px; fill: #2f6b5a; font-weight: 600; }
      `}</style>
    </div>
  )
}
