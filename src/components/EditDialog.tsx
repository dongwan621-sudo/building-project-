import { useEffect, useRef, useState } from 'react'
import { ImagePlus, MessageSquare, Send, X } from 'lucide-react'
import { REVISE_CHIPS, detectReviseOp, opLabel, type PipelineOp } from '../lib/xianggong'
import type { ChatMessage, RenderResult, StyleReference } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  roomName: string
  latestReady: RenderResult | null
  activeRef: StyleReference | null
  messages: ChatMessage[]
  busy: boolean
  progress: number
  pipelineLabel: string
  onUpload: (files: FileList | null) => void
  onSend: (text: string) => void
  onRevise: (text: string, op: PipelineOp) => void
  onDepth: () => void
}

export function EditDialog({
  open,
  onClose,
  roomName,
  latestReady,
  activeRef,
  messages,
  busy,
  progress,
  pipelineLabel,
  onUpload,
  onSend,
  onRevise,
  onDepth,
}: Props) {
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [open, messages, busy, pipelineLabel])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  function submit() {
    const t = text.trim()
    if (!t || busy) return
    setText('')
    onSend(t)
  }

  const previewLeft =
    latestReady?.referenceUrl ?? activeRef?.dataUrl ?? null
  const previewRight = latestReady?.imageUrl ?? activeRef?.dataUrl ?? null

  return (
    <div className="edit-dialog-root" role="dialog" aria-modal="true" aria-label="AI 修改对话框">
      <button className="edit-dialog-backdrop" aria-label="关闭" onClick={onClose} />
      <div className="edit-dialog-sheet">
        <header className="edit-dialog-head">
          <div>
            <p className="brand muted" style={{ margin: 0, fontSize: '0.8rem' }}>
              宅境 · AI 对话修改
            </p>
            <h2 className="h2" style={{ margin: '2px 0 0', fontSize: '1.15rem' }}>
              用喜欢的图改「{roomName}」
            </h2>
          </div>
          <button className="edit-close" onClick={onClose} aria-label="关闭对话框">
            <X size={18} />
          </button>
        </header>

        <div className="edit-dialog-preview">
          <figure>
            {previewLeft ? (
              <img src={previewLeft} alt="参考或修改前" />
            ) : (
              <div className="edit-ph">上传喜欢的图</div>
            )}
            <figcaption>{latestReady?.parentId ? '修改前' : '喜欢的图'}</figcaption>
          </figure>
          <figure>
            {previewRight ? (
              <img src={previewRight} alt="当前效果" />
            ) : (
              <div className="edit-ph">生成后显示</div>
            )}
            <figcaption>
              {latestReady
                ? `我家 · ${opLabel(latestReady.pipeline ?? 'depth_render')}`
                : '我家效果'}
            </figcaption>
          </figure>
        </div>

        <div className="edit-dialog-chat">
          {messages.map((m) => (
            <div key={m.id} className={`edit-bubble ${m.role}`}>
              <p>{m.content}</p>
              {m.attachments?.map((src) => (
                <img key={src.slice(0, 40)} src={src} alt="" className="edit-attach" />
              ))}
            </div>
          ))}
          {busy && (
            <div className="edit-bubble assistant">
              <p>
                {pipelineLabel || '处理中…'} {progress}%
              </p>
              <div className="edit-meter">
                <div style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="edit-dialog-tools">
          <div className="edit-chips">
            {REVISE_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className="edit-chip"
                disabled={busy || !latestReady}
                onClick={() => onRevise(chip.label, chip.op)}
              >
                {chip.label}
                <em>{chip.hint}</em>
              </button>
            ))}
          </div>

          <div className="edit-compose">
            <button
              type="button"
              className="edit-attach-btn"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              aria-label="上传喜欢的图"
            >
              <ImagePlus size={18} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                onUpload(e.target.files)
                e.target.value = ''
              }}
            />
            <input
              className="field edit-input"
              placeholder="说说哪里不合适，或描述想改成什么样…"
              value={text}
              disabled={busy}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit()
              }}
            />
            <button
              type="button"
              className="btn btn-primary edit-send"
              disabled={busy || !text.trim()}
              onClick={submit}
              aria-label="发送"
            >
              <Send size={18} />
            </button>
          </div>

          <button
            type="button"
            className="btn btn-accent btn-block"
            disabled={busy || !activeRef}
            onClick={onDepth}
          >
            <MessageSquare size={16} />
            {latestReady ? '按当前喜欢的图重新出图' : '深度出图 · 放到我家'}
          </button>
        </div>
      </div>

      <style>{`
        .edit-dialog-root {
          position: fixed;
          inset: 0;
          z-index: 80;
          display: grid;
          place-items: end center;
        }
        .edit-dialog-backdrop {
          position: absolute;
          inset: 0;
          background: rgba(26, 28, 25, 0.45);
          border: none;
          padding: 0;
        }
        .edit-dialog-sheet {
          position: relative;
          width: min(480px, 100%);
          max-height: min(92dvh, 860px);
          background: color-mix(in srgb, var(--paper-2) 94%, white);
          border-radius: 22px 22px 0 0;
          box-shadow: 0 -12px 40px rgba(26,28,25,.2);
          display: flex;
          flex-direction: column;
          animation: sheet-up .28s ease both;
          padding-bottom: calc(10px + var(--safe-b));
        }
        @keyframes sheet-up {
          from { transform: translateY(24px); opacity: 0; }
          to { transform: none; opacity: 1; }
        }
        .edit-dialog-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          padding: 16px 16px 10px;
          border-bottom: 1px solid var(--line);
        }
        .edit-close {
          width: 36px; height: 36px; border-radius: 50%;
          display: grid; place-items: center;
          background: rgba(26,28,25,.06);
        }
        .edit-dialog-preview {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          padding: 12px 16px 0;
        }
        .edit-dialog-preview figure { margin: 0; }
        .edit-dialog-preview img,
        .edit-ph {
          width: 100%;
          height: 96px;
          object-fit: cover;
          border-radius: 12px;
          display: block;
          border: 1px solid var(--line);
        }
        .edit-ph {
          display: grid;
          place-items: center;
          background: rgba(26,28,25,.05);
          color: var(--stone);
          font-size: .78rem;
        }
        .edit-dialog-preview figcaption {
          margin-top: 4px;
          text-align: center;
          font-size: .72rem;
          color: var(--ink-soft);
        }
        .edit-dialog-chat {
          flex: 1;
          overflow: auto;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-height: 180px;
        }
        .edit-bubble {
          max-width: 88%;
          padding: 10px 12px;
          border-radius: 14px;
          font-size: .9rem;
          line-height: 1.45;
        }
        .edit-bubble p { margin: 0; }
        .edit-bubble.user {
          align-self: flex-end;
          background: var(--ink);
          color: var(--paper-2);
          border-bottom-right-radius: 4px;
        }
        .edit-bubble.assistant, .edit-bubble.system {
          align-self: flex-start;
          background: rgba(255,255,255,.7);
          border: 1px solid var(--line);
          border-bottom-left-radius: 4px;
        }
        .edit-attach {
          margin-top: 8px;
          width: 100%;
          max-height: 140px;
          object-fit: cover;
          border-radius: 8px;
        }
        .edit-meter {
          margin-top: 8px;
          height: 4px;
          border-radius: 999px;
          background: rgba(26,28,25,.1);
          overflow: hidden;
        }
        .edit-meter > div {
          height: 100%;
          background: var(--accent);
          transition: width .2s ease;
        }
        .edit-dialog-tools {
          padding: 8px 16px 12px;
          border-top: 1px solid var(--line);
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: color-mix(in srgb, var(--paper) 88%, white);
        }
        .edit-chips {
          display: flex;
          gap: 6px;
          overflow-x: auto;
          padding-bottom: 2px;
          -webkit-overflow-scrolling: touch;
        }
        .edit-chip {
          flex: 0 0 auto;
          display: inline-flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1px;
          padding: 8px 10px;
          border-radius: 12px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.7);
          font-size: .76rem;
          font-weight: 500;
        }
        .edit-chip:disabled { opacity: .45; }
        .edit-chip em {
          font-style: normal;
          font-size: .62rem;
          color: var(--accent);
          font-weight: 600;
        }
        .edit-compose {
          display: flex;
          gap: 8px;
          align-items: center;
        }
        .edit-attach-btn {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          border: 1px solid var(--line-strong);
          display: grid;
          place-items: center;
          background: rgba(255,255,255,.75);
          flex-shrink: 0;
        }
        .edit-input { flex: 1; min-height: 44px; }
        .edit-send { width: 48px; padding: 0; flex-shrink: 0; }
      `}</style>
    </div>
  )
}

/** 供外部判断对话是否应触发出图/重绘 */
export function resolveChatAction(text: string): PipelineOp | null {
  return detectReviseOp(text)
}
