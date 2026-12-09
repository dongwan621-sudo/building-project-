import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImageIcon, MessageSquare, Send } from 'lucide-react'
import { AssetLibraryDialog } from '../components/AssetLibraryDialog'
import { EditDialog } from '../components/EditDialog'
import { RecommendedTools } from '../components/RecommendedTools'
import { RenderConfigForm } from '../components/RenderConfigForm'
import { ScanGenerateBridge } from '../components/ScanGenerateBridge'
import { StepRail } from '../components/StepRail'
import type { LibraryAsset } from '../data/assetLibrary'
import { EXAMPLE_RENDERS } from '../data/exampleRenders'
import { FURNITURE_BY_SPACE, SPACE_TYPES } from '../data/renderForm'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { downloadImage } from '../lib/download'
import {
  WEB_INSPIRATIONS,
  assistantReply,
  createRender,
  fileToDataUrl,
  simulateDepthPipeline,
  simulateRevise,
} from '../lib/mockAi'
import {
  REVISE_CHIPS,
  detectReviseOp,
  opLabel,
  shortStyleTitle,
  type PipelineOp,
} from '../lib/xianggong'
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
  const [quickText, setQuickText] = useState('')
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
      `基于整屋扫描「${room.name}」三维结构与上一版生成效果，把素材库「${asset.title}」用到我家空间`,
    )
  }

  async function runDepthWithRef(ref: StyleReference, prompt?: string) {
    if (busy) return
    // 衔接：上一版最终成图作为「改图前」基线
    const prevFinal = project.renders.find((r) => r.status === 'ready' && r.imageUrl)
    const prevFinalUrl = prevFinal?.imageUrl
    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel('基于扫描三维结构，接着上一版生成效果出图…')
    const draftId = `rd-draft-${Date.now()}`
    const styleName = ref.name
    const spaceLabel =
      SPACE_TYPES.find((s) => s.id === spaceType)?.label ?? room.name
    const furn = furniture.length ? `家具：${furniture.join('、')}` : '家具按风格默认'
    const promptText =
      prompt ??
      `基于整屋扫描毛坯${spaceLabel}（${room.areaSqm.toFixed(1)}㎡），参考「${styleName}」，${furn}，按三维结构深度出图`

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
        content: `已基于整屋扫描的「${room.name}」三维结构（${room.areaSqm.toFixed(1)}㎡），接着上一版生成效果，把「${styleName}」落到我家空间。可继续对话微调，或去下载/选料。`,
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
        content: `已结合整屋扫描与三维结构，为「${room.name}」（${room.areaSqm.toFixed(1)}㎡）生成效果。下面可接着这张图换风格或对话微调。`,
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
        content: `「${opLabel(op)}」已完成，仍锁定扫描「${room.name}」结构，并接着上一版生成效果。可继续修改。`,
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
          <p className="muted part1-kicker">{t('part1.label')}</p>
          <div className="studio-tools">
            <RecommendedTools />
          </div>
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
          <section className="panel quick-revise">
            <div className="row space-between" style={{ marginBottom: 10 }}>
              <strong>{t('studio.quickTitle')}</strong>
              <button
                type="button"
                className="open-dialog-btn"
                disabled={busy}
                onClick={() => setDialogOpen(true)}
              >
                <MessageSquare size={14} />
                {t('studio.openDialog')}
              </button>
            </div>
            <form
              className="quick-row"
              onSubmit={(e) => {
                e.preventDefault()
                const text = quickText.trim()
                if (!text || busy) return
                addMessage({
                  id: `m-${Date.now()}`,
                  role: 'user',
                  content: text,
                  createdAt: Date.now(),
                })
                setQuickText('')
                setDialogOpen(true)
                void runDepth(text)
              }}
            >
              <input
                className="quick-input"
                value={quickText}
                onChange={(e) => setQuickText(e.target.value)}
                placeholder={t('studio.quickPlaceholder')}
                disabled={busy}
              />
              <button
                type="submit"
                className="quick-send"
                disabled={busy || !quickText.trim()}
                aria-label="发送"
              >
                <Send size={16} />
              </button>
            </form>
            <button
              type="button"
              className="gallery-fab"
              onClick={() => setDialogOpen(true)}
              aria-label="效果图"
            >
              <ImageIcon size={16} />
              <span>{readyHistory.length}</span>
            </button>
          </section>
        </>
      ) : (
        <>
          <ScanGenerateBridge
            plan={floorPlan}
            roomId={room.id}
            render={latestReady}
            partLabel={t('part2.label')}
          />

          <section className="panel style-pick">
            <div className="row space-between" style={{ marginBottom: 6 }}>
              <strong>选择喜欢的风格</strong>
              <button
                type="button"
                className="linkish"
                disabled={busy}
                onClick={() => setLibraryOpen(true)}
              >
                查看全部
              </button>
            </div>
            <p className="muted" style={{ margin: '0 0 10px', fontSize: '.8rem' }}>
              风格会落到刚才扫描的「{room.name}」三维结构上，并接着当前生成效果继续。
            </p>
            <div className="style-cards">
              {buildStyleCards(latestReady, readyHistory, activeRef?.dataUrl).map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className={`style-card ${card.kind === 'current' ? 'on' : ''}`}
                  disabled={busy}
                  onClick={() => {
                    if (card.kind === 'current') {
                      setDialogOpen(true)
                      return
                    }
                    const ref: StyleReference = {
                      id: `st-${Date.now()}`,
                      name: card.title,
                      dataUrl: card.src,
                      tags: [card.title, '应用到扫描空间'],
                      uploadedAt: Date.now(),
                    }
                    addStyleRef(ref)
                    setSelectedStyleId(ref.id)
                    void runDepthWithRef(
                      ref,
                      `基于整屋扫描的「${room.name}」三维结构，接着上一版生成效果，改用「${card.title}」风格微调`,
                    )
                  }}
                >
                  <img src={card.src} alt={card.title} />
                  <span>{card.title}</span>
                  <em>{card.kind === 'current' ? '扫描空间·当前生成' : '应用到我家扫描空间'}</em>
                </button>
              ))}
            </div>
          </section>

          <section className="panel revise-panel">
            <p className="revise-kicker">二 · 打开对话：根据当前效果微调</p>
            <strong>快速修改（基于扫描结构 + 当前生成效果）</strong>
            <p className="muted" style={{ margin: '6px 0 0', fontSize: '.78rem' }}>
              每次修改都锁定整屋扫描尺寸，只改材质 / 家具 / 光影。
            </p>
            <div className="revise-grid">
              {REVISE_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className="revise-chip"
                  disabled={busy}
                  onClick={() => {
                    if (chip.op === 'depth_render') {
                      const ref: StyleReference = {
                        id: `st-${Date.now()}`,
                        name: chip.label,
                        dataUrl: EXAMPLE_RENDERS.livingWabi.src,
                        tags: ['侘寂', chip.label, '扫描空间'],
                        uploadedAt: Date.now(),
                      }
                      addStyleRef(ref)
                      setSelectedStyleId(ref.id)
                      void runDepthWithRef(
                        ref,
                        `基于扫描「${room.name}」三维结构与上一版生成效果：${chip.label}`,
                      )
                      return
                    }
                    void runRevise(
                      `基于扫描「${room.name}」当前生成效果：${chip.label}`,
                      chip.op,
                    )
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <button
              className="btn btn-accent btn-block"
              style={{ marginTop: 12 }}
              disabled={busy}
              onClick={() => setDialogOpen(true)}
            >
              <MessageSquare size={16} />
              打开对话：接着扫描空间当前效果微调
            </button>
            <div className="part3-row">
              <button
                className="btn btn-ghost grow"
                onClick={() => {
                  setActiveIfNeeded()
                  navigate('/renders')
                }}
              >
                满意了 · 下载效果
              </button>
              <button
                className="btn btn-primary grow"
                onClick={() => navigate(`/materials/${latestReady.id}`)}
              >
                选产品用料 · 找商家
              </button>
            </div>
            <button
              className="btn btn-ghost btn-block"
              style={{ marginTop: 8 }}
              onClick={() => setShowPart1Form((v) => !v)}
            >
              {showPart1Form ? t('studio.collapseForm') : t('studio.reconfig')}
            </button>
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
            {pipelineLabel || '准备深度出图…'} {renderProgress}%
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
        roomMeta={`锁定扫描结构 · ${room.areaSqm.toFixed(1)}㎡ · 层高 ${floorPlan.ceilingHeightM}m · 精度约 90%+`}
        latestReady={latestReady ?? null}
        history={readyHistory}
        activeRef={activeRef ?? null}
        messages={project.messages}
        busy={busy}
        progress={renderProgress}
        pipelineLabel={pipelineLabel}
        onUpload={(files) => void onUpload(files)}
        onOpenLibrary={() => setLibraryOpen(true)}
        onSelectHistory={(id) => setActiveRender(id)}
        onDownload={() => {
          setActiveIfNeeded()
          if (latestReady?.imageUrl) {
            void downloadImage(
              latestReady.imageUrl,
              `zhaijing-${latestReady.roomName}.jpg`,
            )
          }
          navigate('/renders')
        }}
        onMaterials={() => {
          if (latestReady) navigate(`/materials/${latestReady.id}`)
        }}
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
        onRevise={(label, op) => {
          if (op === 'depth_render') {
            const ref: StyleReference = {
              id: `st-${Date.now()}`,
              name: label,
              dataUrl: EXAMPLE_RENDERS.livingWabi.src,
              tags: [label],
              uploadedAt: Date.now(),
            }
            addStyleRef(ref)
            setSelectedStyleId(ref.id)
            void runDepthWithRef(ref, label)
            return
          }
          void runRevise(label, op)
        }}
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
        .studio-page { padding-bottom: 8px; position: relative; }
        .part1-kicker {
          margin: 0 0 4px;
          font-size: .78rem;
          font-weight: 600;
          letter-spacing: .02em;
        }
        .studio-tools { margin: 8px 0 14px; }
        .quick-revise {
          padding: 14px;
          margin: 0 0 12px;
          position: relative;
        }
        .open-dialog-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.7);
          font-size: .78rem;
          font-weight: 600;
          color: var(--ink);
        }
        .quick-row {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .quick-input {
          flex: 1;
          min-width: 0;
          padding: 12px 14px;
          border-radius: 14px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.75);
          font-size: .9rem;
        }
        .quick-send {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--ink);
          color: #fff;
          flex-shrink: 0;
        }
        .quick-send:disabled {
          opacity: .4;
        }
        .gallery-fab {
          position: absolute;
          right: 12px;
          bottom: -6px;
          transform: translateY(50%);
          z-index: 2;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #1a1c19;
          color: #f4f0e8;
          display: grid;
          place-items: center;
          box-shadow: 0 8px 20px rgba(26,28,25,.25);
        }
        .gallery-fab span {
          position: absolute;
          top: -2px;
          right: -2px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--accent);
          color: #fff;
          font-size: .65rem;
          font-weight: 700;
          display: grid;
          place-items: center;
        }
        .style-pick { padding: 14px; margin-bottom: 12px; }
        .linkish {
          color: var(--accent);
          font-size: .82rem;
          font-weight: 600;
        }
        .style-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .style-card {
          padding: 0;
          text-align: left;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.55);
        }
        .style-card.on {
          outline: 2px solid var(--accent);
        }
        .style-card img {
          width: 100%;
          height: 118px;
          object-fit: cover;
          display: block;
        }
        .style-card span {
          display: block;
          padding: 8px 10px 0;
          font-size: .86rem;
          font-weight: 600;
        }
        .style-card em {
          display: block;
          padding: 2px 10px 8px;
          font-style: normal;
          font-size: .68rem;
          color: var(--accent);
          font-weight: 600;
        }
        .revise-panel { padding: 14px; margin-bottom: 12px; }
        .revise-kicker {
          margin: 0 0 8px;
          font-size: .78rem;
          color: var(--accent);
          font-weight: 600;
        }
        .revise-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 10px;
        }
        .revise-chip {
          padding: 9px 12px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.7);
          font-size: .8rem;
          font-weight: 500;
        }
        .part3-row {
          display: flex;
          gap: 8px;
          margin-top: 10px;
        }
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

function buildStyleCards(
  current: { id: string; imageUrl?: string; preview: { styleLabel?: string }; title: string },
  history: { id: string; imageUrl?: string; preview: { styleLabel?: string }; title: string }[],
  refUrl?: string,
) {
  const cards: { id: string; src: string; title: string; kind: 'current' | 'alt' }[] = []

  // 左卡：前面扫描后生成的当前最终效果
  if (current.imageUrl) {
    cards.push({
      id: 'current-gen',
      src: current.imageUrl,
      title: shortStyleTitle(current.preview.styleLabel ?? current.title ?? '当前生成'),
      kind: 'current',
    })
  }

  // 右卡：可换到扫描空间上的另一风格（优先参考图 / 历史 / 产品稿法式·奶油）
  const alts: { id: string; src: string; title: string }[] = []
  if (refUrl && refUrl !== current.imageUrl) {
    alts.push({ id: 'ref', src: refUrl, title: '参考风格' })
  }
  for (const h of history) {
    if (h.imageUrl && h.imageUrl !== current.imageUrl) {
      alts.push({
        id: h.id,
        src: h.imageUrl,
        title: shortStyleTitle(h.preview.styleLabel ?? h.title),
      })
    }
  }
  alts.push(
    {
      id: 'fr',
      src: EXAMPLE_RENDERS.livingNordic.src,
      title: EXAMPLE_RENDERS.livingNordic.label,
    },
    {
      id: 'cream',
      src: EXAMPLE_RENDERS.livingWabi.src,
      title: EXAMPLE_RENDERS.livingWabi.label,
    },
  )

  const alt = alts.find((a) => a.src !== current.imageUrl)
  if (alt) {
    cards.push({ ...alt, kind: 'alt' })
  }

  return cards.slice(0, 2)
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
