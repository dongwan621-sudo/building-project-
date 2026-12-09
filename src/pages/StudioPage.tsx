import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Library, MessageSquare, Send } from 'lucide-react'
import { AssetLibraryDialog } from '../components/AssetLibraryDialog'
import { EditDialog } from '../components/EditDialog'
import { FlowContinuity } from '../components/FlowContinuity'
import { RenderConfigForm } from '../components/RenderConfigForm'
import { StepRail } from '../components/StepRail'
import type { LibraryAsset } from '../data/assetLibrary'
import { FURNITURE_BY_SPACE, SPACE_TYPES } from '../data/renderForm'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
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
  const { t } = useLocale()
  const {
    project,
    setStep,
    addStyleRef,
    removeStyleRef,
    addMessage,
    addRender,
    updateRender,
    selectRoom,
    setActiveRender,
  } = useProject()
  const plan = project.floorPlan
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)
  const [pipelineLabel, setPipelineLabel] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [showPart1Form, setShowPart1Form] = useState(false)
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
    await runDepthWithRef(
      ref,
      `把素材库「${asset.title}」用到我家${room.name}`,
    )
  }

  async function runDepthWithRef(ref: StyleReference, prompt?: string) {
    if (busy) return
    // 衔接：上一版最终成图作为「改图前」基线
    const prevFinal = project.renders.find((r) => r.status === 'ready' && r.imageUrl)
    const prevFinalUrl = prevFinal?.imageUrl
    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel('接着上一版最终效果，换新图出图…')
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
      referenceUrl: prevFinalUrl ?? ref.dataUrl,
      pipeline: 'depth_render',
      parentId: prevFinal?.id,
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
        parentId: prevFinal?.id,
        previousImageUrl: prevFinalUrl,
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        // 左侧对比：上一版最终效果；风格参考仍在 styleRefs
        referenceUrl: prevFinalUrl ?? ref.dataUrl,
        parentId: prevFinal?.id,
        preview: {
          ...result.preview,
          furnishings: furniture.length ? furniture : result.preview.furnishings,
        },
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `已接着上一版最终效果，把「${styleName}」应用到「${room.name}」。可继续对话微调，或去下载/选料。`,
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

  const inPart2 = !!latestReady?.imageUrl
  const readyHistory = project.renders.filter((r) => r.status === 'ready' && r.imageUrl)

  function setActiveIfNeeded() {
    if (latestReady) setActiveRender(latestReady.id)
  }

  return (
    <main className="page studio-page">
      <StepRail step="studio" phase={inPart2 ? 'part2' : 'part1'} />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        {inPart2 ? t('studio.part2Brand') : t('studio.part1Brand')}
      </p>

      {!inPart2 ? (
        <>
          <FlowContinuity
            partLabel={t('part1.label')}
            title={t('studio.part1Title')}
            subtitle={t('studio.part1Sub')}
            baselineLabel={t('studio.part1Baseline')}
            nextHint={t('studio.part1Next')}
          />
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
            roomHint={`${room.name} · ${floorPlan.ceilingHeightM}m`}
          />
        </>
      ) : (
        <>
          <FlowContinuity
            partLabel={t('part2.label')}
            title={t('studio.part2Title')}
            subtitle={t('studio.part2Sub')}
            baselineLabel={t('studio.part2Baseline')}
            baselineImage={latestReady.imageUrl}
            nextHint={t('studio.part2Next')}
          />

          <section className="panel compare-panel">
            <div className="row space-between" style={{ marginBottom: 8 }}>
              <strong>{t('studio.finalEffect')}</strong>
              <span className="chip">{opLabel(latestReady.pipeline ?? 'depth_render')}</span>
            </div>
            <div className="compare-grid">
              <figure>
                <img
                  src={
                    latestReady.referenceUrl ??
                    activeRef?.dataUrl ??
                    latestReady.imageUrl
                  }
                  alt={t('studio.refImage')}
                />
                <figcaption>
                  {latestReady.parentId ? t('studio.prevFinal') : t('studio.refImage')}
                </figcaption>
              </figure>
              <figure>
                <img src={latestReady.imageUrl} alt={t('studio.finalEffect')} />
                <figcaption>
                  {t('studio.myHome')} · {latestReady.roomName}
                </figcaption>
              </figure>
            </div>
            <div className="stack" style={{ marginTop: 12 }}>
              <button
                className="btn btn-primary btn-block"
                disabled={busy}
                onClick={() => setLibraryOpen(true)}
              >
                <Library size={16} />
                {t('studio.openLibrary')}
              </button>
              <button
                className="btn btn-accent btn-block"
                disabled={busy}
                onClick={() => setDialogOpen(true)}
              >
                <MessageSquare size={16} />
                {t('studio.openChat')}
              </button>
            </div>
          </section>

          <section className="panel chat-panel">
            <strong>{t('studio.quickRevise')}</strong>
            <div className="revise-row" style={{ marginTop: 10 }}>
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
            <div className="chat-compose" style={{ marginTop: 10 }}>
              <input
                className="field"
                placeholder={t('studio.chatPlaceholder')}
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
                aria-label="send"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="stack" style={{ marginTop: 10 }}>
              <button
                className="btn btn-primary btn-block"
                onClick={() => {
                  setActiveIfNeeded()
                  navigate('/renders')
                }}
              >
                {t('studio.toPart3Download')}
              </button>
              <button
                className="btn btn-accent btn-block"
                onClick={() => navigate(`/materials/${latestReady.id}`)}
              >
                {t('studio.toPart3Materials')}
              </button>
              <button
                className="btn btn-ghost btn-block"
                onClick={() => setShowPart1Form((v) => !v)}
              >
                {showPart1Form ? t('studio.collapseForm') : t('studio.reconfig')}
              </button>
            </div>
            <div ref={chatEnd} />
          </section>

          {showPart1Form && (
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
          )}
        </>
      )}

      {busy && (
        <section className="panel" style={{ padding: 12, marginBottom: 12 }}>
          <p style={{ margin: 0 }}>
            {pipelineLabel || t('studio.processing')} {renderProgress}%
          </p>
          <div className="mini-meter">
            <div style={{ width: `${renderProgress}%` }} />
          </div>
        </section>
      )}

      <EditDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        roomName={room.name}
        latestReady={latestReady ?? null}
        history={readyHistory}
        activeRef={activeRef ?? null}
        messages={project.messages}
        busy={busy}
        progress={renderProgress}
        pipelineLabel={pipelineLabel}
        onUpload={(files) => void onUpload(files)}
        onOpenLibrary={() => setLibraryOpen(true)}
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
