import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Library, MessageSquare, Send } from 'lucide-react'
import { AssetLibraryDialog } from '../components/AssetLibraryDialog'
import { EditDialog } from '../components/EditDialog'
import { RenderConfigForm } from '../components/RenderConfigForm'
import { StepRail } from '../components/StepRail'
import type { LibraryAsset } from '../data/assetLibrary'
import { FURNITURE_BY_SPACE, SPACE_TYPES } from '../data/renderForm'
import { useProject } from '../context/ProjectContext'
import {
  WEB_INSPIRATIONS,
  assistantReply,
  createRender,
  fileToDataUrl,
  simulateDepthPipeline,
  simulateRevise,
} from '../lib/mockAi'
import { REVISE_CHIPS, detectReviseOp, opLabel, type PipelineOp } from '../lib/xianggong'
import type { StyleReference } from '../types'

export function StudioPage() {
  const navigate = useNavigate()
  const {
    project,
    setStep,
    addStyleRef,
    removeStyleRef,
    addMessage,
    addRender,
    updateRender,
    selectRoom,
  } = useProject()
  const plan = project.floorPlan
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)
  const [pipelineLabel, setPipelineLabel] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [spaceType, setSpaceType] = useState('living')
  const [furniture, setFurniture] = useState<string[]>(
    FURNITURE_BY_SPACE.living.slice(0, 3),
  )
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null)
  const chatEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setStep('studio')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [project.messages, busy, pipelineLabel])

  const selected = useMemo(() => {
    if (!plan) return null
    const byType = plan.rooms.find((r) => mapSpaceToRoomType(spaceType) === r.type)
    return (
      plan.rooms.find((r) => r.id === project.selectedRoomId) ??
      byType ??
      plan.rooms[0] ??
      null
    )
  }, [plan, project.selectedRoomId, spaceType])

  if (!plan || !selected) return null

  const floorPlan = plan
  const room = selected
  const latestReady = project.renders.find((r) => r.status === 'ready')
  const activeRef =
    project.styleRefs.find((r) => r.id === selectedStyleId) ?? project.styleRefs[0]

  function onSpaceTypeChange(id: string) {
    setSpaceType(id)
    setFurniture(FURNITURE_BY_SPACE[id]?.slice(0, 3) ?? ['其他'])
    const matched = floorPlan.rooms.find((r) => r.type === mapSpaceToRoomType(id))
    if (matched) selectRoom(matched.id)
  }

  function toggleFurniture(name: string) {
    setFurniture((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    )
  }

  async function onUpload(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const dataUrl = await fileToDataUrl(file)
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '') || '喜欢的参考图',
      dataUrl,
      tags: guessTags(file.name),
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setSelectedStyleId(ref.id)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `上传了设计风格参考：${ref.name}`,
      createdAt: Date.now(),
      attachments: [dataUrl],
    })
  }

  function pickInspiration(insp: (typeof WEB_INSPIRATIONS)[number]) {
    const existing = project.styleRefs.find((r) => r.dataUrl === insp.src)
    if (existing) {
      setSelectedStyleId(existing.id)
      return
    }
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: insp.name,
      dataUrl: insp.src,
      tags: [...insp.tags],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setSelectedStyleId(ref.id)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `选用设计风格：${insp.name}`,
      createdAt: Date.now(),
      attachments: [insp.src],
    })
  }

  async function applyLibraryAsset(asset: LibraryAsset) {
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: asset.title,
      dataUrl: asset.src,
      tags: [...asset.tags, asset.style],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    setSelectedStyleId(ref.id)
    setLibraryOpen(false)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `不喜欢上一版，改用素材库「${asset.title}」放到我家空间`,
      createdAt: Date.now(),
      attachments: [asset.src],
    })
    // 等状态写入后再出图：用本次选中的 ref 直接跑
    await runDepthWithRef(
      ref,
      `把素材库「${asset.title}」用到我家${room.name}`,
    )
  }

  async function runDepthWithRef(ref: StyleReference, prompt?: string) {
    if (busy) return
    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel('准备把新喜欢的图放到我家…')
    const draftId = `rd-draft-${Date.now()}`
    const styleName = ref.name
    const spaceLabel =
      SPACE_TYPES.find((s) => s.id === spaceType)?.label ?? room.name
    const furn = furniture.length ? `家具：${furniture.join('、')}` : '家具按风格默认'
    const promptText =
      prompt ??
      `毛坯${spaceLabel}，参考「${styleName}」，${furn}，按整屋三维结构深度出图`

    addRender({
      id: draftId,
      title: `${room.name}效果图`,
      roomId: room.id,
      roomName: room.name,
      prompt: promptText,
      styleIds: [ref.id, ...project.styleRefs.map((s) => s.id)],
      referenceUrl: ref.dataUrl,
      pipeline: 'depth_render',
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '生成中',
        furnishings: furniture,
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateDepthPipeline()) {
        setRenderProgress(step.progress)
        setPipelineLabel(step.label)
      }
      const result = await createRender({
        roomId: room.id,
        roomName: room.name,
        roomType: room.type,
        prompt: promptText,
        styleRefs: [ref, ...project.styleRefs],
        pipeline: 'depth_render',
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: ref.dataUrl,
        preview: {
          ...result.preview,
          furnishings: furniture.length ? furniture : result.preview.furnishings,
        },
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `已把「${styleName}」应用到你家「${room.name}」。若不满意，可再换素材库或上传新图。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
      setDialogOpen(true)
    } finally {
      setBusy(false)
      setRenderProgress(0)
      setPipelineLabel('')
    }
  }

  function buildPrompt(extra?: string) {
    const spaceLabel =
      SPACE_TYPES.find((s) => s.id === spaceType)?.label ?? room.name
    const furn = furniture.length ? `家具：${furniture.join('、')}` : '家具按风格默认'
    const style = activeRef?.name ?? '当前参考风格'
    const base = `毛坯${spaceLabel}，参考「${style}」，${furn}，按整屋三维结构深度出图`
    return extra ? `${extra}；${base}` : base
  }

  async function sendChat() {
    const text = input.trim()
    if (!text || busy) return
    setInput('')
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: Date.now(),
    })

    const op = detectReviseOp(text)
    setTimeout(() => addMessage(assistantReply(text)), 350)

    if (op === 'depth_render' || (!latestReady && op)) {
      await runDepth(text)
      return
    }
    if (op && latestReady) {
      await runRevise(text, op)
    }
  }

  async function runDepth(prompt?: string) {
    if (busy) return
    if (!activeRef) {
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: '请先点选或上传一张喜欢的设计风格参考图，再点「生成」。',
        createdAt: Date.now(),
      })
      return
    }

    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel('准备深度出图…')
    const draftId = `rd-draft-${Date.now()}`
    const promptText = buildPrompt(prompt)

    addRender({
      id: draftId,
      title: `${room.name}效果图`,
      roomId: room.id,
      roomName: room.name,
      prompt: promptText,
      styleIds: project.styleRefs.map((s) => s.id),
      referenceUrl: activeRef.dataUrl,
      pipeline: 'depth_render',
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '生成中',
        furnishings: furniture,
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateDepthPipeline()) {
        setRenderProgress(step.progress)
        setPipelineLabel(step.label)
      }
      const result = await createRender({
        roomId: room.id,
        roomName: room.name,
        roomType: room.type,
        prompt: promptText,
        styleRefs: project.styleRefs,
        pipeline: 'depth_render',
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: activeRef.dataUrl,
        preview: {
          ...result.preview,
          furnishings: furniture.length ? furniture : result.preview.furnishings,
        },
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `空间效果图已生成（${room.name}）。可打开对话框继续修改，或去下载 / 选料。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
      setDialogOpen(true)
    } finally {
      setBusy(false)
      setRenderProgress(0)
      setPipelineLabel('')
    }
  }

  async function runRevise(prompt: string, op: PipelineOp) {
    if (busy || !latestReady) return
    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel(`${opLabel(op)}…`)
    const draftId = `rd-draft-${Date.now()}`

    addRender({
      id: draftId,
      title: `${room.name} · ${opLabel(op)}`,
      roomId: room.id,
      roomName: room.name,
      prompt,
      styleIds: project.styleRefs.map((s) => s.id),
      referenceUrl: latestReady.imageUrl ?? activeRef?.dataUrl,
      pipeline: op,
      parentId: latestReady.id,
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '修改中',
        furnishings: furniture,
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const step of simulateRevise(op)) {
        setRenderProgress(step.progress)
        setPipelineLabel(step.label)
      }
      const result = await createRender({
        roomId: room.id,
        roomName: room.name,
        roomType: room.type,
        prompt,
        styleRefs: project.styleRefs,
        pipeline: op,
        parentId: latestReady.id,
        previousImageUrl: latestReady.imageUrl,
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: latestReady.imageUrl ?? activeRef?.dataUrl,
        title: `${room.name} · ${opLabel(op)}`,
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `「${opLabel(op)}」已完成。可继续在对话框修改。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
      setDialogOpen(true)
    } finally {
      setBusy(false)
      setRenderProgress(0)
      setPipelineLabel('')
    }
  }

  return (
    <main className="page studio-page">
      <StepRail step="studio" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 效果生成
      </p>
      <h1 className="h2">整屋结构已就绪，配置需求出效果图</h1>
      <p className="lead">
        基于完整 CAD / 三维空间，选择空间类型、家具需求，点选或上传喜欢的参考图后一键生成。
      </p>

      <RenderConfigForm
        spaceType={spaceType}
        onSpaceType={onSpaceTypeChange}
        furniture={furniture}
        onToggleFurniture={toggleFurniture}
        styleRefs={project.styleRefs}
        selectedStyleId={selectedStyleId ?? activeRef?.id ?? null}
        onSelectStyle={setSelectedStyleId}
        onUploadStyle={(files) => void onUpload(files)}
        onRemoveStyle={removeStyleRef}
        onPickInspiration={pickInspiration}
        onOpenLibrary={() => setLibraryOpen(true)}
        busy={busy}
        onGenerate={() => void runDepth()}
        roomHint={`${room.name} · 层高 ${floorPlan.ceilingHeightM}m`}
      />

      {busy && (
        <section className="panel" style={{ padding: 12, marginBottom: 12 }}>
          <p style={{ margin: 0 }}>
            {pipelineLabel || '生成中…'} {renderProgress}%
          </p>
          <div className="mini-meter">
            <div style={{ width: `${renderProgress}%` }} />
          </div>
        </section>
      )}

      {latestReady?.imageUrl && (
        <section className="panel compare-panel">
          <div className="row space-between" style={{ marginBottom: 8 }}>
            <strong>最新成图</strong>
            <span className="chip">{opLabel(latestReady.pipeline ?? 'depth_render')}</span>
          </div>
          <div className="compare-grid">
            <figure>
              <img
                src={latestReady.referenceUrl ?? activeRef?.dataUrl ?? latestReady.imageUrl}
                alt="参考"
              />
              <figcaption>
                {latestReady.parentId ? '修改前' : '喜欢的参考图'}
              </figcaption>
            </figure>
            <figure>
              <img src={latestReady.imageUrl} alt="我家效果" />
              <figcaption>我家 · {latestReady.roomName}</figcaption>
            </figure>
          </div>
          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 12 }}
            disabled={busy}
            onClick={() => setLibraryOpen(true)}
          >
            <Library size={16} />
            不喜欢？去素材库换一张喜欢的图
          </button>
          <p className="muted" style={{ margin: '8px 0 0', textAlign: 'center' }}>
            可搜索客户效果图，点选后自动用到你家空间
          </p>
        </section>
      )}

      <section className="panel chat-panel">
        <div className="row space-between" style={{ marginBottom: 8 }}>
          <strong>快捷修改</strong>
          <button className="btn btn-ghost" style={{ minHeight: 36 }} onClick={() => setDialogOpen(true)}>
            <MessageSquare size={16} /> 打开对话框
          </button>
        </div>
        {latestReady && (
          <div className="revise-row">
            {REVISE_CHIPS.map((chip) => (
              <button
                key={chip.id}
                className="revise-chip"
                disabled={busy}
                onClick={() => void runRevise(chip.label, chip.op)}
              >
                {chip.label}
                <em>{chip.hint}</em>
              </button>
            ))}
          </div>
        )}
        <div className="chat-compose">
          <input
            className="field"
            placeholder="例如：光线再暖一点 / 沙发换成布艺"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void sendChat()
            }}
          />
          <button
            className="btn btn-primary send-btn"
            onClick={() => void sendChat()}
            disabled={!input.trim() || busy}
            aria-label="发送"
          >
            <Send size={18} />
          </button>
        </div>
        {latestReady && (
          <div className="stack" style={{ marginTop: 10 }}>
            <button className="btn btn-ghost btn-block" onClick={() => navigate('/renders')}>
              下载效果图 / 进入选料区
            </button>
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate(`/materials/${latestReady.id}`)}
            >
              按当前效果生成用料表
            </button>
          </div>
        )}
        <div ref={chatEnd} />
      </section>

      <EditDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        roomName={room.name}
        latestReady={latestReady ?? null}
        activeRef={activeRef ?? null}
        messages={project.messages}
        busy={busy}
        progress={renderProgress}
        pipelineLabel={pipelineLabel}
        onUpload={(files) => void onUpload(files)}
        onSend={(t) => {
          addMessage({
            id: `m-${Date.now()}`,
            role: 'user',
            content: t,
            createdAt: Date.now(),
          })
          const op = detectReviseOp(t)
          setTimeout(() => addMessage(assistantReply(t)), 350)
          if (op === 'depth_render' || (!latestReady && op)) {
            void runDepth(t)
            return
          }
          if (op && latestReady) {
            void runRevise(t, op)
          }
        }}
        onRevise={(label, op) => void runRevise(label, op)}
        onDepth={() => void runDepth()}
      />

      <AssetLibraryDialog
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        roomType={spaceType}
        roomName={room.name}
        busy={busy}
        onPickAsset={(asset) => void applyLibraryAsset(asset)}
        onUpload={async (files) => {
          if (!files?.length) return
          const file = files[0]
          const dataUrl = await fileToDataUrl(file)
          const ref: StyleReference = {
            id: `st-${Date.now()}`,
            name: file.name.replace(/\.[^.]+$/, '') || '突然喜欢的图',
            dataUrl,
            tags: guessTags(file.name),
            uploadedAt: Date.now(),
          }
          addStyleRef(ref)
          setSelectedStyleId(ref.id)
          setLibraryOpen(false)
          addMessage({
            id: `m-${Date.now()}`,
            role: 'user',
            content: `上传了突然喜欢的图：${ref.name}`,
            createdAt: Date.now(),
            attachments: [dataUrl],
          })
          await runDepthWithRef(ref, `把新上传的喜欢的图用到我家${room.name}`)
        }}
      />

      <style>{`
        .studio-page { padding-bottom: 8px; }
        .compare-panel { padding: 12px; margin-bottom: 12px; }
        .compare-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .compare-grid figure { margin: 0; }
        .compare-grid img {
          width: 100%; height: 120px; object-fit: cover;
          border-radius: 10px; display: block;
        }
        .compare-grid figcaption {
          margin-top: 6px; font-size: .75rem; color: var(--ink-soft); text-align: center;
        }
        .chat-panel { padding: 12px; }
        .revise-row {
          display: flex; flex-wrap: wrap; gap: 6px;
          margin-bottom: 10px;
        }
        .revise-chip {
          display: inline-flex; flex-direction: column; align-items: flex-start;
          gap: 1px;
          padding: 8px 10px;
          border-radius: 12px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          font-size: .78rem;
          font-weight: 500;
        }
        .revise-chip em {
          font-style: normal;
          font-size: .65rem;
          color: var(--accent);
          font-weight: 600;
        }
        .chat-compose { display: flex; gap: 8px; }
        .send-btn { width: 48px; padding: 0; flex-shrink: 0; }
        .mini-meter {
          margin-top: 8px; height: 4px; border-radius: 999px;
          background: rgba(26,28,25,.1); overflow: hidden;
        }
        .mini-meter > div {
          height: 100%; background: var(--accent);
          transition: width .2s ease;
        }
      `}</style>
    </main>
  )
}

function mapSpaceToRoomType(spaceId: string): string {
  switch (spaceId) {
    case 'study':
    case 'kids':
      return 'bedroom'
    case 'entry':
      return 'hallway'
    default:
      return spaceId
  }
}

function guessTags(name: string): string[] {
  const n = name.toLowerCase()
  const tags: string[] = []
  if (/wood|木|原木|wabi|侘寂/.test(n)) tags.push('原木')
  if (/nordic|北欧|light|浅/.test(n)) tags.push('浅色')
  if (/luxury|轻奢|dark|暗/.test(n)) tags.push('暗调')
  if (/mid|中古|walnut|胡桃/.test(n)) tags.push('胡桃木')
  return tags.length ? tags : ['自定义风格']
}
