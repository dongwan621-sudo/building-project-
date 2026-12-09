import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquare, Wand2 } from 'lucide-react'
import { Space3D } from '../components/Space3D'
import { StepRail } from '../components/StepRail'
import { useProject } from '../context/ProjectContext'

export function SpacePage() {
  const navigate = useNavigate()
  const { project, setStep, selectRoom } = useProject()
  const plan = project.floorPlan

  useEffect(() => {
    setStep('space3d')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  if (!plan) return null

  const selected = plan.rooms.find((r) => r.id === project.selectedRoomId)

  return (
    <main className="page">
      <StepRail step="space3d" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 三维空间
      </p>
      <h1 className="h2">可交互三维户型</h1>
      <p className="lead" style={{ marginBottom: 14 }}>
        由整屋 CAD 平面挤出墙体与层高，保留约 90% 尺寸精度，作为毛坯设计出图的空间底座。
      </p>

      <Space3D
        plan={plan}
        selectedRoomId={project.selectedRoomId}
        onSelectRoom={selectRoom}
      />

      <section className="panel" style={{ marginTop: 12, padding: 14 }}>
        <div className="row space-between">
          <strong>{selected?.name ?? '未选择房间'}</strong>
          <span className="muted">层高 {plan.ceilingHeightM} m</span>
        </div>
        <p className="muted" style={{ margin: '8px 0 0' }}>
          选中房间后，进入 AI 工作室可针对该空间上传参考图并生成效果图。
        </p>
      </section>

      <div className="stack" style={{ marginTop: 14 }}>
        <button className="btn btn-primary btn-block" onClick={() => navigate('/studio')}>
          <Wand2 size={18} />
          配置需求 · 上传参考图生成效果
        </button>
        <button className="btn btn-ghost btn-block" onClick={() => navigate('/floorplan')}>
          <MessageSquare size={18} />
          返回平面图核对尺寸
        </button>
      </div>
    </main>
  )
}
