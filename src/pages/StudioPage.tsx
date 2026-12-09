import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, MessageSquare, Send, Sparkles, X } from 'lucide-react'
import { EditDialog } from '../components/EditDialog'
import { StepRail } from '../components/StepRail'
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
  const chatEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setStep('studio')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [project.messages, busy, pipelineLabel])

  if (!plan) return null

  const selected =
    plan.rooms.find((r) => r.id === project.selectedRoomId) ?? plan.rooms[0]
  const latestReady = project.renders.find((r) => r.status === 'ready')
  const activeRef = project.styleRefs[0]

  async function onUpload(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const dataUrl = await fileToDataUrl(file)
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '') || '网上收藏的效果图',
      dataUrl,
      tags: guessTags(file.name),
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `上传了我喜欢的效果图：${ref.name}`,
      createdAt: Date.now(),
      attachments: [dataUrl],
    })
    setTimeout(() => {
      addMessage({
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        content: `已收到你喜欢的图。可在对话框里点「深度出图 · 放到我家」，或直接说想怎么改。`,
        createdAt: Date.now(),
      })
      setDialogOpen(true)
    }, 400)
  }

  function pickInspiration(insp: (typeof WEB_INSPIRATIONS)[number]) {
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: insp.name,
      dataUrl: insp.src,
      tags: [...insp.tags],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `选用网上收藏：${insp.name}`,
      createdAt: Date.now(),
      attachments: [insp.src],
    })
    setTimeout(() => {
      addMessage({
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        content: `好，以这张为风格参考。点「深度出图 · 放到我家」，看看它在你家「${selected.name}」的效果。`,
        createdAt: Date.now(),
      })
    }, 350)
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
        content: '请先上传（或点选）一张你喜欢的效果图，再放到我家空间。',
        createdAt: Date.now(),
      })
      return
    }

    setBusy(true)
    setRenderProgress(0)
    setPipelineLabel('准备深度出图…')
    const draftId = `rd-draft-${Date.now()}`
    const promptText =
      prompt ??
      `把「${activeRef.name}」放到我家${selected.name}（深度出图）`

    addRender({
      id: draftId,
      title: `${selected.name}效果图`,
      roomId: selected.id,
      roomName: selected.name,
      prompt: promptText,
      styleIds: project.styleRefs.map((s) => s.id),
      referenceUrl: activeRef.dataUrl,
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
        setRenderProgress(step.progress)
        setPipelineLabel(step.label)
      }
      const result = await createRender({
        roomId: selected.id,
        roomName: selected.name,
        roomType: selected.type,
        prompt: promptText,
        styleRefs: project.styleRefs,
        pipeline: 'depth_render',
      })
      updateRender(draftId, {
        ...result,
        id: draftId,
        status: 'ready',
        referenceUrl: activeRef.dataUrl,
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `「深度出图」完成：参考图已迁移到你家「${selected.name}」。打开对话框继续用喜欢的图或文字修改。`,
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
      title: `${selected.name} · ${opLabel(op)}`,
      roomId: selected.id,
      roomName: selected.name,
      prompt,
      styleIds: project.styleRefs.map((s) => s.id),
      referenceUrl: latestReady.imageUrl ?? activeRef?.dataUrl,
      pipeline: op,
      parentId: latestReady.id,
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '修改中',
        furnishings: [],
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
        roomId: selected.id,
        roomName: selected.name,
        roomType: selected.type,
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
        title: `${selected.name} · ${opLabel(op)}`,
      })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `「${opLabel(op)}」已完成。可在对话框里继续改，或查看效果图库版本。`,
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
        宅境 · 放到我家
      </p>
      <h1 className="h2">喜欢的效果图 → 我家空间</h1>
      <p className="lead">
        当前房间：
        <select
          className="room-select"
          value={selected.id}
          onChange={(e) => selectRoom(e.target.value)}
        >
          {plan.rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </p>

      <section className="panel style-block">
        <div className="row space-between">
          <strong>上传网上收藏的效果图</strong>
          <label className="btn btn-ghost upload-btn">
            <ImagePlus size={16} />
            上传
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onUpload(e.target.files)}
            />
          </label>
        </div>
        <p className="muted" style={{ margin: '8px 0 0' }}>
          或先点选一张演示灵感（模拟你在网上收藏的图）
        </p>
        <div className="insp-grid">
          {WEB_INSPIRATIONS.map((insp) => (
            <button
              key={insp.id}
              className={`insp-card ${activeRef?.dataUrl === insp.src ? 'on' : ''}`}
              onClick={() => pickInspiration(insp)}
            >
              <img src={insp.src} alt={insp.name} />
              <span>{insp.name.replace('网上收藏 · ', '')}</span>
            </button>
          ))}
        </div>
        {project.styleRefs.length > 0 && (
          <div className="ref-grid">
            {project.styleRefs.map((ref) => (
              <figure key={ref.id} className="ref-item">
                <img src={ref.dataUrl} alt={ref.name} />
                <button
                  className="ref-remove"
                  aria-label="移除"
                  onClick={() => removeStyleRef(ref.id)}
                >
                  <X size={14} />
                </button>
                <figcaption>{ref.name}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {latestReady?.imageUrl && (
        <section className="panel compare-panel">
          <div className="row space-between" style={{ marginBottom: 8 }}>
            <strong>对比图</strong>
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
        </section>
      )}

      <section className="panel chat-panel">
        <div className="chat-list">
          {project.messages.map((m) => (
            <div key={m.id} className={`bubble ${m.role}`}>
              <p>{m.content}</p>
              {m.attachments?.map((src) => (
                <img key={src.slice(0, 48)} src={src} alt="附件" className="bubble-img" />
              ))}
            </div>
          ))}
          {busy && (
            <div className="bubble assistant">
              <p>
                {pipelineLabel || '处理中…'} {renderProgress}%
              </p>
              <div className="mini-meter">
                <div style={{ width: `${renderProgress}%` }} />
              </div>
            </div>
          )}
          <div ref={chatEnd} />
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

        <button
          className="btn btn-accent btn-block"
          style={{ marginTop: 10 }}
          disabled={busy}
          onClick={() => void runDepth()}
        >
          <Sparkles size={18} />
          深度出图 · 放到我家{selected.name}
        </button>
        <button
          className="btn btn-primary btn-block"
          style={{ marginTop: 8 }}
          onClick={() => setDialogOpen(true)}
        >
          <MessageSquare size={18} />
          打开 AI 修改对话框
        </button>
        {latestReady && (
          <>
            <button
              className="btn btn-ghost btn-block"
              style={{ marginTop: 8 }}
              onClick={() => navigate('/renders')}
            >
              下载效果图 / 进入选料区
            </button>
            <button
              className="btn btn-ghost btn-block"
              style={{ marginTop: 8 }}
              onClick={() => navigate(`/materials/${latestReady.id}`)}
            >
              按当前效果生成用料表
            </button>
          </>
        )}
      </section>

      <EditDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        roomName={selected.name}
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
            return
          }
        }}
        onRevise={(label, op) => void runRevise(label, op)}
        onDepth={() => void runDepth()}
      />

      <style>{`
        .studio-page { padding-bottom: 8px; }
        .room-select {
          margin-left: 8px;
          border: 1px solid var(--line-strong);
          border-radius: 999px;
          padding: 4px 10px;
          background: rgba(255,255,255,.55);
        }
        .style-block { padding: 14px; margin: 14px 0; }
        .upload-btn { min-height: 36px; padding: 0 12px; font-size: .82rem; }
        .insp-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 10px;
        }
        .insp-card {
          border: 1px solid var(--line);
          border-radius: 12px;
          overflow: hidden;
          padding: 0;
          background: rgba(255,255,255,.45);
          text-align: left;
        }
        .insp-card.on { outline: 2px solid var(--accent); }
        .insp-card img {
          width: 100%; height: 72px; object-fit: cover; display: block;
        }
        .insp-card span {
          display: block; padding: 6px 8px; font-size: .75rem;
        }
        .ref-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 12px;
        }
        .ref-item {
          position: relative; margin: 0;
          border-radius: 10px; overflow: hidden;
          border: 1px solid var(--line);
        }
        .ref-item img { aspect-ratio: 1; object-fit: cover; width: 100%; }
        .ref-item figcaption {
          font-size: .68rem; padding: 4px 6px; color: var(--ink-soft);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ref-remove {
          position: absolute; top: 4px; right: 4px;
          width: 24px; height: 24px; border-radius: 50%;
          background: rgba(26,28,25,.72); color: #fff;
          display: grid; place-items: center;
        }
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
        .chat-list {
          max-height: 240px; overflow: auto;
          display: flex; flex-direction: column; gap: 10px;
          padding: 4px 2px 12px;
        }
        .bubble {
          max-width: 88%;
          padding: 10px 12px;
          border-radius: 14px;
          font-size: .9rem;
          line-height: 1.45;
        }
        .bubble p { margin: 0; }
        .bubble.user {
          align-self: flex-end;
          background: var(--ink);
          color: var(--paper-2);
          border-bottom-right-radius: 4px;
        }
        .bubble.assistant, .bubble.system {
          align-self: flex-start;
          background: rgba(255,255,255,.65);
          border: 1px solid var(--line);
          border-bottom-left-radius: 4px;
        }
        .bubble-img {
          margin-top: 8px; border-radius: 8px; width: 100%;
          max-height: 160px; object-fit: cover;
        }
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

function guessTags(name: string): string[] {
  const n = name.toLowerCase()
  const tags: string[] = []
  if (/wood|木|原木|wabi|侘寂/.test(n)) tags.push('原木')
  if (/nordic|北欧|light|浅/.test(n)) tags.push('浅色')
  if (/luxury|轻奢|dark|暗/.test(n)) tags.push('暗调')
  if (/mid|中古|walnut|胡桃/.test(n)) tags.push('胡桃木')
  return tags.length ? tags : ['自定义风格']
}
