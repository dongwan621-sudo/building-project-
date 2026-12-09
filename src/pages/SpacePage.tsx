import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ImagePlus,
  Loader2,
  MessageSquare,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react'
import { Space3D } from '../components/Space3D'
import { StepRail } from '../components/StepRail'
import { useProject } from '../context/ProjectContext'
import {
  WEB_INSPIRATIONS,
  createRender,
  fileToDataUrl,
  simulateDepthPipeline,
} from '../lib/mockAi'
import type { StyleReference } from '../types'

export function SpacePage() {
  const navigate = useNavigate()
  const {
    project,
    setStep,
    selectRoom,
    addStyleRef,
    removeStyleRef,
    addRender,
    updateRender,
    addMessage,
    setActiveRender,
  } = useProject()
  const plan = project.floorPlan
  const fileRef = useRef<HTMLInputElement>(null)

  const [conceptId, setConceptId] = useState<string | null>(
    project.styleRefs[0]?.id ?? null,
  )
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [label, setLabel] = useState('')

  useEffect(() => {
    setStep('space3d')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  if (!plan) return null

  const floorPlan = plan
  const selected = floorPlan.rooms.find((r) => r.id === project.selectedRoomId)
  const concept =
    project.styleRefs.find((r) => r.id === conceptId) ?? project.styleRefs[0] ?? null

  async function onUploadConcept(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const dataUrl = await fileToDataUrl(file)
    const ref: StyleReference = {
      id: `st-concept-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '') || '我的概念图',
      dataUrl,
      tags: ['概念图', '用户上传'],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setConceptId(ref.id)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `在三维空间为「${selected?.name ?? '房间'}」上传概念图：${ref.name}`,
      createdAt: Date.now(),
      attachments: [dataUrl],
    })
  }

  function pickInspiration(insp: (typeof WEB_INSPIRATIONS)[number]) {
    const existing = project.styleRefs.find((r) => r.dataUrl === insp.src)
    if (existing) {
      setConceptId(existing.id)
      return
    }
    const ref: StyleReference = {
      id: `st-concept-${Date.now()}`,
      name: insp.name,
      dataUrl: insp.src,
      tags: [...insp.tags, '概念图'],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setConceptId(ref.id)
  }

  async function generateFromConcept() {
    if (!selected || !concept || busy) return
    setBusy(true)
    setProgress(0)
    setLabel('根据概念图准备深度出图…')
    const draftId = `rd-draft-${Date.now()}`
    const promptText = `基于整屋扫描「${selected.name}」三维结构（${selected.areaSqm.toFixed(1)}㎡ · 层高 ${floorPlan.ceilingHeightM}m），按用户上传/点选的概念图「${concept.name}」生成想要的空间效果`

    addRender({
      id: draftId,
      title: `${selected.name}效果图`,
      roomId: selected.id,
      roomName: selected.name,
      prompt: promptText,
      styleIds: [concept.id],
      referenceUrl: concept.dataUrl,
      pipeline: 'depth_render',
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '生成中',
        furnishings: [],
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateDepthPipeline()) {
        setProgress(step.progress)
        setLabel(`概念图出图 · ${step.label}`)
      }
      const result = await createRender({
        roomId: selected.id,
        roomName: selected.name,
        roomType: selected.type,
        prompt: promptText,
        styleRefs: [concept],
        pipeline: 'depth_render',
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: concept.dataUrl,
      })
      setActiveRender(draftId)
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `已根据你的概念图「${concept.name}」，在扫描的「${selected.name}」三维空间生成想要的效果。可继续换单品微调，或下载 / 查商家。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
      navigate('/studio')
    } finally {
      setBusy(false)
      setProgress(0)
      setLabel('')
    }
  }

  return (
    <main className="page space-page">
      <StepRail step="space3d" phase="part1" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 三维空间
      </p>
      <h1 className="h2">可交互三维户型</h1>
      <p className="lead" style={{ marginBottom: 14 }}>
        选中房间后上传概念图，按三维结构生成你想要的空间效果。
      </p>

      <Space3D
        plan={floorPlan}
        selectedRoomId={project.selectedRoomId}
        onSelectRoom={selectRoom}
      />

      <section className="panel room-card">
        <div className="row space-between">
          <strong>{selected?.name ?? '未选择房间'}</strong>
          <span className="muted">层高 {floorPlan.ceilingHeightM} m</span>
        </div>
        <p className="muted" style={{ margin: '8px 0 0' }}>
          选中房间后，上传概念图（喜欢的效果参考），即可生成该空间效果图。
        </p>
      </section>

      <section className="panel concept-panel">
        <div className="row space-between" style={{ marginBottom: 8 }}>
          <strong>上传概念图</strong>
          <span className="muted" style={{ fontSize: '.75rem' }}>
            针对「{selected?.name ?? '房间'}」
          </span>
        </div>
        <p className="muted" style={{ margin: '0 0 10px', fontSize: '.82rem' }}>
          上传你想要的空间效果概念图，或点选示例概念；系统会锁定三维尺寸后按概念出图。
        </p>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void onUploadConcept(e.target.files)}
        />

        <div className="concept-rail">
          <button
            type="button"
            className="concept-add"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus size={22} />
            <span>上传概念图</span>
          </button>
          {WEB_INSPIRATIONS.map((insp) => {
            const on = concept?.dataUrl === insp.src
            return (
              <button
                key={insp.id}
                type="button"
                className={`concept-card ${on ? 'on' : ''}`}
                disabled={busy}
                onClick={() => pickInspiration(insp)}
              >
                <img src={insp.src} alt={insp.name} />
              </button>
            )
          })}
          {project.styleRefs
            .filter((r) => !WEB_INSPIRATIONS.some((i) => i.src === r.dataUrl))
            .map((ref) => (
              <div
                key={ref.id}
                className={`concept-card uploaded ${conceptId === ref.id ? 'on' : ''}`}
              >
                <button
                  type="button"
                  className="concept-pick"
                  disabled={busy}
                  onClick={() => setConceptId(ref.id)}
                >
                  <img src={ref.dataUrl} alt={ref.name} />
                </button>
                <button
                  type="button"
                  className="concept-del"
                  aria-label="删除"
                  disabled={busy}
                  onClick={() => {
                    removeStyleRef(ref.id)
                    if (conceptId === ref.id) setConceptId(null)
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
        </div>

        {concept && (
          <div className="concept-preview">
            <img src={concept.dataUrl} alt={concept.name} />
            <div>
              <strong>已选概念图</strong>
              <p className="muted">{concept.name}</p>
            </div>
          </div>
        )}
      </section>

      {busy && (
        <section className="panel" style={{ padding: 12, marginTop: 12 }}>
          <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Loader2 size={16} className="spin" />
            {label} {progress}%
          </p>
          <div className="meter">
            <div style={{ width: `${progress}%` }} />
          </div>
        </section>
      )}

      <div className="stack" style={{ marginTop: 14 }}>
        <button
          className="btn btn-accent btn-block"
          disabled={busy || !selected || !concept}
          onClick={() => void generateFromConcept()}
        >
          <Sparkles size={18} />
          根据概念图生成想要的效果
        </button>
        <button
          className="btn btn-primary btn-block"
          disabled={busy}
          onClick={() => navigate('/studio')}
        >
          <Wand2 size={18} />
          去工作室继续配置需求
        </button>
        <button
          className="btn btn-ghost btn-block"
          disabled={busy}
          onClick={() => navigate('/floorplan')}
        >
          <MessageSquare size={18} />
          返回上一步平面图
        </button>
      </div>

      <style>{`
        .space-page { padding-bottom: 20px; }
        .room-card { margin-top: 12px; padding: 14px; }
        .concept-panel { margin-top: 12px; padding: 14px; }
        .concept-rail {
          display: flex; gap: 8px; overflow-x: auto;
          padding-bottom: 4px;
          -webkit-overflow-scrolling: touch;
        }
        .concept-add, .concept-card {
          flex: 0 0 88px;
          width: 88px; height: 88px;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          padding: 0;
        }
        .concept-add {
          display: grid; place-items: center; gap: 2px;
          border: 1px dashed var(--line-strong);
          background: rgba(255,255,255,.45);
          color: var(--ink-soft); font-size: .72rem;
        }
        .concept-card {
          border: 1px solid var(--line);
          background: rgba(255,255,255,.4);
        }
        .concept-card.on { outline: 2px solid var(--accent); }
        .concept-card img, .concept-pick img {
          width: 100%; height: 100%; object-fit: cover; display: block;
        }
        .concept-pick {
          width: 100%; height: 100%; padding: 0; border: none; background: none;
        }
        .concept-del {
          position: absolute; top: 4px; right: 4px;
          width: 22px; height: 22px; border-radius: 50%;
          background: rgba(26,28,25,.7); color: #fff;
          display: grid; place-items: center;
        }
        .concept-preview {
          margin-top: 12px;
          display: flex; gap: 12px; align-items: center;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.5);
        }
        .concept-preview img {
          width: 64px; height: 64px; border-radius: 10px; object-fit: cover;
        }
        .concept-preview strong { display: block; font-size: .9rem; }
        .concept-preview p { margin: 4px 0 0; font-size: .78rem; }
        .meter {
          margin-top: 8px; height: 4px; border-radius: 999px;
          background: rgba(26,28,25,.1); overflow: hidden;
        }
        .meter > div {
          height: 100%; background: var(--accent);
          transition: width .2s ease;
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  )
}
