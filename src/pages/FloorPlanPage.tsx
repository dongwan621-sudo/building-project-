import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Ruler } from 'lucide-react'
import { CadFloorPlan } from '../components/CadFloorPlan'
import { StepRail } from '../components/StepRail'
import { useProject } from '../context/ProjectContext'

export function FloorPlanPage() {
  const navigate = useNavigate()
  const { project, setStep, selectRoom } = useProject()
  const plan = project.floorPlan

  useEffect(() => {
    setStep('floorplan')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  if (!plan) return null

  const selected = plan.rooms.find((r) => r.id === project.selectedRoomId)

  return (
    <main className="page">
      <StepRail step="floorplan" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · CAD 平面图
      </p>
      <div className="row space-between" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 className="h2">{plan.name}</h1>
          <p className="lead">整屋扫描生成的完整平面；点击房间查看面积与尺寸（单位：mm）</p>
        </div>
        <div className="stack" style={{ gap: 6, alignItems: 'flex-end' }}>
          <span className="chip">
            <Ruler size={14} /> {plan.totalAreaSqm}㎡
          </span>
          <span className="chip">尺寸精度约 92%</span>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <CadFloorPlan
          plan={plan}
          selectedRoomId={project.selectedRoomId}
          onSelectRoom={selectRoom}
        />
      </div>

      {selected && (
        <section className="panel room-card" style={{ marginTop: 12, padding: 14 }}>
          <div className="row space-between">
            <strong>{selected.name}</strong>
            <span className="muted">{selected.areaSqm.toFixed(1)} ㎡</span>
          </div>
          <p className="muted" style={{ margin: '6px 0 0' }}>
            地面：{selected.floorFinish ?? '未指定'} · 层高 {plan.ceilingHeightM} m
          </p>
        </section>
      )}

      <div className="room-chips">
        {plan.rooms.map((room) => (
          <button
            key={room.id}
            className={`room-chip ${room.id === project.selectedRoomId ? 'on' : ''}`}
            onClick={() => selectRoom(room.id)}
          >
            {room.name}
          </button>
        ))}
      </div>

      <button
        className="btn btn-accent btn-block"
        style={{ marginTop: 16 }}
        onClick={() => navigate('/space')}
      >
        <Box size={18} />
        接着平面图 · 生成三维空间图
      </button>

      <style>{`
        .room-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
        .room-chip {
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.4);
          font-size: .82rem;
        }
        .room-chip.on {
          background: var(--ink);
          color: var(--paper-2);
          border-color: var(--ink);
        }
      `}</style>
    </main>
  )
}
