import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, Send, Sparkles, X } from 'lucide-react'
import { StepRail } from '../components/StepRail'
import { STYLE_PRESETS } from '../data/demoFloorPlan'
import { useProject } from '../context/ProjectContext'
import {
  assistantReply,
  createRender,
  fileToDataUrl,
  simulateRender,
} from '../lib/mockAi'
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
  const chatEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setStep('studio')
    if (!plan) navigate('/scan', { replace: true })
  }, [plan, navigate, setStep])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [project.messages, busy])

  if (!plan) return null

  const selected =
    plan.rooms.find((r) => r.id === project.selectedRoomId) ?? plan.rooms[0]

  async function onUpload(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const dataUrl = await fileToDataUrl(file)
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, '') || '参考图',
      dataUrl,
      tags: guessTags(file.name),
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'user',
      content: `上传了风格参考：${ref.name}`,
      createdAt: Date.now(),
      attachments: [dataUrl],
    })
    setTimeout(() => {
      addMessage(
        assistantReply(
          `参考图「${ref.name}」，标签 ${ref.tags.join('、') || '自定义'}`,
        ),
      )
    }, 450)
  }

  function applyPreset(presetId: string) {
    const preset = STYLE_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 400
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const g = ctx.createLinearGradient(0, 0, 640, 400)
    g.addColorStop(0, preset.palette[0])
    g.addColorStop(0.55, preset.palette[1])
    g.addColorStop(1, preset.palette[2])
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 640, 400)
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    ctx.fillRect(48, 56, 280, 180)
    ctx.fillStyle = 'rgba(0,0,0,0.18)'
    ctx.fillRect(360, 120, 200, 160)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    const ref: StyleReference = {
      id: `st-${Date.now()}`,
      name: preset.name,
      dataUrl,
      tags: preset.tags,
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    addMessage({
      id: `m-${Date.now()}`,
      role: 'assistant',
      content: `已加入风格预设「${preset.name}」。可以说「按这个风格生成客厅效果图」。`,
      createdAt: Date.now(),
    })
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

    const wantsRender = /生成|出图|效果图|渲染/.test(text)
    setTimeout(() => addMessage(assistantReply(text)), 400)

    if (wantsRender) {
      await runRender(text)
    }
  }

  async function runRender(prompt: string) {
    if (busy) return
    setBusy(true)
    setRenderProgress(0)
    const draftId = `rd-draft-${Date.now()}`
    addRender({
      id: draftId,
      title: `${selected.name}效果图`,
      roomId: selected.id,
      roomName: selected.name,
      prompt,
      styleIds: project.styleRefs.map((s) => s.id),
      preview: {
        palette: ['#ccc', '#bbb', '#aaa'],
        mood: '生成中',
        furnishings: [],
      },
      status: 'generating',
      createdAt: Date.now(),
    })

    try {
      for await (const p of simulateRender()) {
        setRenderProgress(p)
      }
      const result = await createRender({
        roomId: selected.id,
        roomName: selected.name,
        roomType: selected.type,
        prompt,
        styleRefs: project.styleRefs,
      })
      updateRender(draftId, { ...result, id: draftId, status: 'ready' })
      addMessage({
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: `「${selected.name}」效果图已生成${result.preview.styleLabel ? `（${result.preview.styleLabel}）` : ''}，可在效果图库查看，或继续调整风格。`,
        createdAt: Date.now(),
        attachments: result.imageUrl ? [result.imageUrl] : undefined,
      })
    } finally {
      setBusy(false)
      setRenderProgress(0)
    }
  }

  return (
    <main className="page studio-page">
      <StepRail step="studio" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · AI 空间工作室
      </p>
      <h1 className="h2">三维空间上出效果图</h1>
      <p className="lead">
        当前空间：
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
          <strong>风格参考</strong>
          <label className="btn btn-ghost upload-btn">
            <ImagePlus size={16} />
            上传图片
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onUpload(e.target.files)}
            />
          </label>
        </div>
        <div className="preset-row">
          {STYLE_PRESETS.map((p) => (
            <button key={p.id} className="preset" onClick={() => applyPreset(p.id)}>
              <span
                className="preset-swatch"
                style={{
                  background: `linear-gradient(135deg, ${p.palette[0]}, ${p.palette[1]}, ${p.palette[2]})`,
                }}
              />
              {p.name}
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

      <section className="panel chat-panel">
        <div className="chat-list">
          {project.messages.map((m) => (
            <div key={m.id} className={`bubble ${m.role}`}>
              <p>{m.content}</p>
              {m.attachments?.map((src) => (
                <img key={src.slice(0, 32)} src={src} alt="附件" className="bubble-img" />
              ))}
            </div>
          ))}
          {busy && (
            <div className="bubble assistant">
              <p>正在基于三维空间生成效果图… {renderProgress}%</p>
              <div className="mini-meter">
                <div style={{ width: `${renderProgress}%` }} />
              </div>
            </div>
          )}
          <div ref={chatEnd} />
        </div>

        <div className="chat-compose">
          <input
            className="field"
            placeholder="例如：按侘寂原木生成客厅效果图"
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
          onClick={() =>
            void runRender(
              project.styleRefs[0]
                ? `按「${project.styleRefs[0].name}」风格生成${selected.name}效果图`
                : `生成${selected.name}现代自然风格效果图`,
            )
          }
        >
          <Sparkles size={18} />
          一键生成当前房间效果图
        </button>
      </section>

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
        .preset-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 12px;
        }
        .preset {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 10px; border-radius: 12px;
          border: 1px solid var(--line); background: rgba(255,255,255,.45);
          font-size: .82rem; text-align: left;
        }
        .preset-swatch {
          width: 22px; height: 22px; border-radius: 6px; flex-shrink: 0;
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
        .chat-panel { padding: 12px; }
        .chat-list {
          max-height: 280px; overflow: auto;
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
          max-height: 180px; object-fit: cover;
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
