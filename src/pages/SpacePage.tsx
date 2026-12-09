import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  ImagePlus,
  MessageSquare,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { EffectShowcase } from '../components/EffectShowcase'
import { FurnitureReplacePanel } from '../components/FurnitureReplacePanel'
import { Space3D } from '../components/Space3D'
import { StepRail } from '../components/StepRail'
import { FURNITURE_BY_SPACE } from '../data/renderForm'
import { useProject } from '../context/ProjectContext'
import {
  WEB_INSPIRATIONS,
  createRender,
  fileToDataUrl,
  simulateDepthPipeline,
  simulateRevise,
} from '../lib/mockAi'
import type { StyleReference } from '../types'

type SpacePhase = 'config' | 'showcase' | 'replace' | 'final'

function roomTypeToFurnitureKey(type: string): string {
  switch (type) {
    case 'hallway':
      return 'entry'
    default:
      return FURNITURE_BY_SPACE[type] ? type : 'living'
  }
}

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
  const [furniture, setFurniture] = useState<string[]>(['沙发', '茶几', '电视柜'])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [label, setLabel] = useState('')
  const [localEffectUrl, setLocalEffectUrl] = useState<string | null>(null)
  const [activeRenderId, setLocalRenderId] = useState<string | null>(null)
  const [phase, setPhase] = useState<SpacePhase>('config')
  const [replacedLabel, setReplacedLabel] = useState<string | null>(null)
  const [productFocus, setProductFocus] = useState('sofa')
  const [viewMode, setViewMode] = useState<'structure' | 'effect' | 'split'>(
    'structure',
  )

  useEffect(() => {
    setStep('space3d')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  const floorPlan = plan
  const selected = useMemo(() => {
    if (!floorPlan) return null
    return floorPlan.rooms.find((r) => r.id === project.selectedRoomId) ?? floorPlan.rooms[0]
  }, [floorPlan, project.selectedRoomId])

  const furnitureOpts = useMemo(() => {
    const key = roomTypeToFurnitureKey(selected?.type ?? 'living')
    return FURNITURE_BY_SPACE[key] ?? FURNITURE_BY_SPACE.living
  }, [selected?.type])

  useEffect(() => {
    setFurniture(furnitureOpts.slice(0, 3))
  }, [furnitureOpts])

  if (!floorPlan || !selected) return null

  const activePlan = floorPlan
  const activeRoom = selected
  const concept =
    project.styleRefs.find((r) => r.id === conceptId) ?? project.styleRefs[0] ?? null
  const roomEffect =
    localEffectUrl ??
    project.renders.find(
      (r) => r.roomId === activeRoom.id && r.status === 'ready' && r.imageUrl,
    )?.imageUrl ??
    null

  async function onUploadConcept(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const dataUrl = await fileToDataUrl(file)
    const ref: StyleReference = {
      id: `st-concept-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '') || '我的概念图',
      dataUrl,
      tags: ['概念图', '三维空间配置'],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setConceptId(ref.id)
    setViewMode('structure')
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `在三维空间「${activeRoom.name}」配置效果 · 上传概念图：${ref.name}`,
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
      tags: [...insp.tags, '概念图', '三维空间配置'],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setConceptId(ref.id)
  }

  function toggleFurniture(name: string) {
    setFurniture((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    )
  }

  async function generateInSpace() {
    if (!concept || busy) return
    setBusy(true)
    setProgress(0)
    setLabel('在三维空间按概念配置出图…')
    setViewMode('structure')
    const draftId = `rd-draft-${Date.now()}`
    const furn = furniture.length ? `家具：${furniture.join('、')}` : '家具按概念默认'
    const promptText = `在整屋三维「${activeRoom.name}」（${activeRoom.areaSqm.toFixed(1)}㎡ · 层高 ${activePlan.ceilingHeightM}m）内配置效果；概念「${concept.name}」；${furn}`

    addRender({
      id: draftId,
      title: `${activeRoom.name}效果图`,
      roomId: activeRoom.id,
      roomName: activeRoom.name,
      prompt: promptText,
      styleIds: [concept.id],
      referenceUrl: concept.dataUrl,
      pipeline: 'depth_render',
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '三维配置中',
        furnishings: furniture,
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateDepthPipeline()) {
        setProgress(step.progress)
        setLabel(`三维空间出图 · ${step.label}`)
      }
      const result = await createRender({
        roomId: activeRoom.id,
        roomName: activeRoom.name,
        roomType: activeRoom.type,
        prompt: promptText,
        styleRefs: [concept],
        pipeline: 'depth_render',
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: concept.dataUrl,
        preview: {
          ...result.preview,
          furnishings: furniture,
        },
      })
      setActiveRender(draftId)
      setLocalRenderId(draftId)
      if (result.imageUrl) {
        setLocalEffectUrl(result.imageUrl)
        setViewMode('effect')
        setPhase('showcase')
      }
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `已在三维空间「${activeRoom.name}」按概念图生成效果。请先查看展示；若不喜欢沙发或地毯，可点选后搜索/拍照替换，再进入产品区找材料与商家。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
    } finally {
      setBusy(false)
      setProgress(0)
      setLabel('')
    }
  }

  async function replaceItem(params: {
    itemLabel: string
    fromLabel: string
    toLabel: string
    likedItemUrl: string
    focusCategory: string
  }) {
    if (busy || !localEffectUrl) return
    const ref: StyleReference = {
      id: `st-item-${Date.now()}`,
      name: params.toLabel || `喜欢的${params.itemLabel}`,
      dataUrl: params.likedItemUrl,
      tags: [params.itemLabel, '单品替换', params.toLabel],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setProductFocus(params.focusCategory)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `不喜欢效果图里的${params.fromLabel}，选定「${params.toLabel}」作为喜欢的${params.itemLabel}进行替换`,
      createdAt: Date.now(),
      attachments: [params.likedItemUrl],
    })

    setBusy(true)
    setProgress(0)
    setLabel(`更换${params.itemLabel}…`)
    const draftId = `rd-draft-${Date.now()}`
    const prompt = `在「${activeRoom.name}」当前效果中，把${params.fromLabel}替换为用户选定的喜欢的${params.itemLabel}`
    const parentId = activeRenderId ?? undefined

    addRender({
      id: draftId,
      title: `${activeRoom.name} · 换${params.itemLabel}`,
      roomId: activeRoom.id,
      roomName: activeRoom.name,
      prompt,
      styleIds: [ref.id],
      referenceUrl: localEffectUrl,
      pipeline: 'precise_redraw',
      parentId,
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '更换中',
        furnishings: furniture,
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateRevise('precise_redraw')) {
        setProgress(step.progress)
        setLabel(`${params.toLabel} · ${step.label}`)
      }
      const result = await createRender({
        roomId: activeRoom.id,
        roomName: activeRoom.name,
        roomType: activeRoom.type,
        prompt,
        styleRefs: [ref],
        pipeline: 'precise_redraw',
        parentId,
        previousImageUrl: localEffectUrl,
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: localEffectUrl,
        title: `${activeRoom.name} · 换${params.itemLabel}`,
      })
      setActiveRender(draftId)
      setLocalRenderId(draftId)
      if (result.imageUrl) {
        setLocalEffectUrl(result.imageUrl)
        setViewMode('effect')
        setReplacedLabel(params.toLabel || params.itemLabel)
        setPhase('final')
      }
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `最终效果已生成（已换${params.itemLabel}）。可保存效果图，或进入产品区查找相关材料与商家、查看施工案例。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
    } finally {
      setBusy(false)
      setProgress(0)
      setLabel('')
    }
  }

  function goProductArea(focus = productFocus) {
    const rid =
      activeRenderId ??
      project.renders.find((r) => r.status === 'ready' && r.imageUrl)?.id
    if (!rid) return
    navigate(`/materials/${rid}?focus=${encodeURIComponent(focus)}`)
  }

  function saveEffect() {
    navigate('/renders')
  }

  return (
    <main className="page space-page">
      <StepRail step="space3d" phase="part1" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 三维空间配置效果
      </p>
      <h1 className="h2">在三维图里配置你想要的效果</h1>
      <p className="lead" style={{ marginBottom: 12 }}>
        点选房间 → 配置家具与概念图 → 在三维视口内生成并对照效果。
      </p>

      {roomEffect && (
        <div className="view-tabs">
          <button
            type="button"
            className={viewMode === 'structure' ? 'on' : ''}
            onClick={() => setViewMode('structure')}
          >
            三维结构
          </button>
          <button
            type="button"
            className={viewMode === 'split' ? 'on' : ''}
            onClick={() => setViewMode('split')}
          >
            结构 + 效果
          </button>
          <button
            type="button"
            className={viewMode === 'effect' ? 'on' : ''}
            onClick={() => setViewMode('effect')}
          >
            空间效果
          </button>
        </div>
      )}

      <Space3D
        plan={activePlan}
        selectedRoomId={project.selectedRoomId}
        onSelectRoom={selectRoom}
        conceptUrl={concept?.dataUrl}
        effectUrl={roomEffect}
        viewMode={roomEffect ? viewMode : 'structure'}
        busyLabel={busy ? label : null}
        progress={progress}
      />

      {phase === 'config' && (
        <section className="panel config-panel">
          <div className="row space-between">
            <strong>
              <Box size={16} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              当前房间 · {activeRoom.name}
            </strong>
            <span className="muted">层高 {activePlan.ceilingHeightM} m</span>
          </div>
          <p className="muted" style={{ margin: '8px 0 0', fontSize: '.82rem' }}>
            选中房间后上传概念图，在三维空间生成效果；生成后会先展示成图。
          </p>

          <div className="cfg-block">
            <div className="row space-between">
              <strong>家具配置</strong>
              <span className="muted" style={{ fontSize: '.75rem' }}>
                可多选
              </span>
            </div>
            <div className="chip-row">
              {furnitureOpts.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`sel ${furniture.includes(name) ? 'on' : ''}`}
                  disabled={busy}
                  onClick={() => toggleFurniture(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="cfg-block">
            <div className="row space-between" style={{ marginBottom: 8 }}>
              <strong>上传概念图</strong>
              <span className="muted" style={{ fontSize: '.75rem' }}>
                针对「{activeRoom.name}」
              </span>
            </div>
            <p className="muted" style={{ margin: '0 0 10px', fontSize: '.82rem' }}>
              上传你想要的空间效果概念图，或点选示例；系统锁定三维尺寸后按概念出图。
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
              {WEB_INSPIRATIONS.map((insp) => (
                <button
                  key={insp.id}
                  type="button"
                  className={`concept-card ${concept?.dataUrl === insp.src ? 'on' : ''}`}
                  disabled={busy}
                  onClick={() => pickInspiration(insp)}
                >
                  <img src={insp.src} alt={insp.name} />
                </button>
              ))}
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
          </div>
        </section>
      )}

      {(phase === 'showcase' || phase === 'final') && concept && roomEffect && (
        <EffectShowcase
          roomName={activeRoom.name}
          conceptUrl={concept.dataUrl}
          conceptName={concept.name}
          effectUrl={roomEffect}
          stage={phase === 'final' ? 'final' : 'review'}
          replacedLabel={replacedLabel}
          onReplaceItem={() => setPhase('replace')}
          onFindProducts={() => goProductArea()}
          onSave={saveEffect}
          onBackToConfig={() => {
            setPhase('config')
            setViewMode('structure')
          }}
        />
      )}

      {phase === 'replace' && roomEffect && (
        <>
          <FurnitureReplacePanel
            roomName={activeRoom.name}
            currentImage={roomEffect}
            busy={busy}
            onReplace={(p) => void replaceItem(p)}
          />
          <div className="stack" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              disabled={busy}
              onClick={() => setPhase(replacedLabel ? 'final' : 'showcase')}
            >
              返回效果展示
            </button>
          </div>
        </>
      )}

      <div className="stack" style={{ marginTop: 14 }}>
        {phase === 'config' && (
          <button
            className="btn btn-accent btn-block"
            disabled={busy || !concept}
            onClick={() => void generateInSpace()}
          >
            <Sparkles size={18} />
            根据概念图生成想要的效果
          </button>
        )}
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
        .view-tabs {
          display: flex;
          gap: 6px;
          margin-bottom: 10px;
        }
        .view-tabs button {
          flex: 1;
          padding: 8px 6px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.45);
          font-size: .75rem;
          font-weight: 600;
        }
        .view-tabs button.on {
          background: var(--ink);
          color: var(--paper-2);
          border-color: var(--ink);
        }
        .config-panel {
          margin-top: 12px;
          padding: 14px;
        }
        .cfg-block { margin-top: 14px; }
        .chip-row {
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;
        }
        .sel {
          padding: 8px 12px; border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.5);
          font-size: .82rem;
        }
        .sel.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 600;
        }
        .concept-rail {
          display: flex; gap: 8px; overflow-x: auto;
          padding-bottom: 4px;
          -webkit-overflow-scrolling: touch;
        }
        .concept-add, .concept-card {
          flex: 0 0 80px;
          width: 80px; height: 80px;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          padding: 0;
        }
        .concept-add {
          display: grid; place-items: center; gap: 2px;
          border: 1px dashed var(--line-strong);
          background: rgba(255,255,255,.45);
          color: var(--ink-soft); font-size: .7rem;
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
      `}</style>
    </main>
  )
}
