import { useEffect, useRef, useState } from 'react'
import { Mic, Send, X } from 'lucide-react'
import { PhonePortal } from './PhonePortal'
import {
  CHAT_QUICK_CHIPS,
  detectReviseOp,
  opLabel,
  type PipelineOp,
} from '../lib/xianggong'
import type { ChatMessage, RenderResult, StyleReference } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  roomName: string
  /** 扫描房间面积等，用于提示改图锁定结构 */
  roomMeta?: string
  latestReady: RenderResult | null
  history?: RenderResult[]
  activeRef: StyleReference | null
  messages: ChatMessage[]
  busy: boolean
  progress: number
  pipelineLabel: string
  onUpload: (files: FileList | null) => void
  onSend: (text: string) => void
  onRevise: (text: string, op: PipelineOp) => void
  onDepth: () => void
  onOpenLibrary?: () => void
  onSelectHistory?: (id: string) => void
  onDownload?: () => void
  onMaterials?: () => void
}

export function EditDialog({
  open,
  onClose,
  roomName,
  roomMeta,
  latestReady,
  history = [],
  activeRef,
  messages,
  busy,
  progress,
  pipelineLabel,
  onUpload,
  onSend,
  onRevise,
  onDepth,
  onOpenLibrary,
  onSelectHistory,
  onDownload,
  onMaterials,
}: Props) {
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [open, messages, busy, pipelineLabel, latestReady?.id])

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

  const baseline = latestReady?.imageUrl ?? activeRef?.dataUrl ?? null
  const versions = history.filter((h) => h.status === 'ready' && h.imageUrl).slice(0, 8)

  return (
    <PhonePortal>
      <div className="edit-dialog-root" role="dialog" aria-modal="true" aria-label="AI 修改对话框">
        <button className="edit-dialog-backdrop" aria-label="关闭" onClick={onClose} />
        <div className="edit-dialog-sheet">
          <header className="edit-dialog-head">
            <div>
              <p className="brand muted" style={{ margin: 0, fontSize: '0.78rem' }}>
                二 · 接着扫描空间的生成效果微调
              </p>
              <h2 className="h2" style={{ margin: '2px 0 0', fontSize: '1.12rem' }}>
                对话改「{roomName}」
              </h2>
              {roomMeta && (
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '.72rem' }}>
                  {roomMeta}
                </p>
              )}
            </div>
            <button className="edit-close" onClick={onClose} aria-label="关闭对话框">
              <X size={18} />
            </button>
          </header>

          {versions.length > 0 && (
            <div className="edit-versions" aria-label="历史成图">
              {versions.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  className={`edit-ver ${h.id === latestReady?.id ? 'on' : ''}`}
                  onClick={() => onSelectHistory?.(h.id)}
                >
                  <img src={h.imageUrl} alt={h.title} />
                  <span>{i === 0 ? '最新' : `v${versions.length - i}`}</span>
                </button>
              ))}
            </div>
          )}

          <div className="edit-dialog-chat">
            <div className="edit-bubble assistant">
              <p>
                已基于整屋扫描的「{roomName}」三维结构生成效果
                {latestReady?.preview.styleLabel
                  ? `（${latestReady.preview.styleLabel}）`
                  : ''}
                。下面大图是上一步生成结果，可继续微调局部，或换风格仍锁定同一扫描户型。
              </p>
            </div>

            {baseline && (
              <figure className="edit-hero">
                <img src={baseline} alt="扫描空间上的当前生成效果" />
                <figcaption>
                  {latestReady
                    ? `扫描空间生成 · ${opLabel(latestReady.pipeline ?? 'depth_render')} · ${latestReady.preview.styleLabel ?? roomName}`
                    : '当前生成效果'}
                </figcaption>
              </figure>
            )}

            {messages
              .filter((m) => m.role !== 'system')
              .slice(-8)
              .map((m) => (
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
              {CHAT_QUICK_CHIPS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className="edit-chip"
                  disabled={busy || !latestReady}
                  onClick={() => onRevise(chip.label, chip.op)}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {onOpenLibrary && (
              <button
                type="button"
                className="btn btn-accent btn-block edit-lib-cta"
                disabled={busy}
                onClick={() => {
                  onClose()
                  onOpenLibrary()
                }}
              >
                不喜欢？从素材库重新生成
              </button>
            )}
            {!onOpenLibrary && (
              <button
                type="button"
                className="btn btn-accent btn-block edit-lib-cta"
                disabled={busy || !activeRef}
                onClick={onDepth}
              >
                按当前喜欢的图重新出图
              </button>
            )}

            {(onDownload || onMaterials) && (
              <div className="edit-finish-row">
                {onDownload && (
                  <button type="button" className="btn btn-ghost grow" onClick={onDownload}>
                    满意 · 下载
                  </button>
                )}
                {onMaterials && (
                  <button type="button" className="btn btn-primary grow" onClick={onMaterials}>
                    选产品 · 找商家
                  </button>
                )}
              </div>
            )}

            <div className="edit-compose">
              <button
                type="button"
                className="edit-attach-btn"
                disabled={busy}
                onClick={() => fileRef.current?.click()}
                aria-label="上传喜欢的图"
              >
                <Mic size={18} />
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
                placeholder="告诉我哪里不对，我帮你改"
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
          </div>
        </div>

        <style>{`
          .edit-dialog-root {
            position: absolute;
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
            width: 100%;
            max-width: 100%;
            max-height: 94%;
            background: #f3eee4;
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
            padding: 14px 16px 8px;
          }
          .edit-close {
            width: 36px; height: 36px; border-radius: 50%;
            display: grid; place-items: center;
            background: rgba(26,28,25,.06);
            flex-shrink: 0;
          }
          .edit-versions {
            display: flex;
            gap: 8px;
            overflow-x: auto;
            padding: 0 14px 10px;
            scrollbar-width: none;
          }
          .edit-versions::-webkit-scrollbar { display: none; }
          .edit-ver {
            flex: 0 0 auto;
            width: 64px;
            padding: 0;
            text-align: center;
          }
          .edit-ver img {
            width: 64px; height: 48px; object-fit: cover;
            border-radius: 10px; display: block;
            border: 2px solid transparent;
          }
          .edit-ver.on img { border-color: var(--accent); }
          .edit-ver span {
            display: block; margin-top: 3px;
            font-size: .65rem; color: var(--ink-soft);
          }
          .edit-dialog-chat {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: 4px 14px 12px;
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .edit-bubble {
            max-width: 92%;
            padding: 10px 12px;
            border-radius: 14px;
            font-size: .88rem;
            line-height: 1.45;
          }
          .edit-bubble p { margin: 0; }
          .edit-bubble.assistant {
            align-self: flex-start;
            background: rgba(255,255,255,.72);
            border: 1px solid var(--line);
          }
          .edit-bubble.user {
            align-self: flex-end;
            background: var(--accent-soft);
            border: 1px solid rgba(47,107,90,.22);
          }
          .edit-hero {
            margin: 0;
            border-radius: 16px;
            overflow: hidden;
            border: 1px solid var(--line);
            background: #fff;
          }
          .edit-hero img {
            width: 100%;
            height: 210px;
            object-fit: cover;
            display: block;
          }
          .edit-hero figcaption {
            padding: 8px 10px;
            font-size: .72rem;
            color: var(--ink-soft);
            background: rgba(255,255,255,.8);
          }
          .edit-attach {
            margin-top: 8px;
            width: 100%;
            max-height: 120px;
            object-fit: cover;
            border-radius: 10px;
          }
          .edit-meter {
            margin-top: 8px; height: 4px; border-radius: 999px;
            background: rgba(26,28,25,.1); overflow: hidden;
          }
          .edit-meter > div {
            height: 100%; background: var(--accent);
            transition: width .2s ease;
          }
          .edit-dialog-tools {
            padding: 8px 14px 4px;
            border-top: 1px solid var(--line);
            background: color-mix(in srgb, #f3eee4 92%, white);
          }
          .edit-chips {
            display: flex;
            gap: 8px;
            overflow-x: auto;
            padding-bottom: 8px;
            scrollbar-width: none;
          }
          .edit-chips::-webkit-scrollbar { display: none; }
          .edit-chip {
            flex: 0 0 auto;
            padding: 8px 12px;
            border-radius: 999px;
            border: 1px solid var(--line-strong);
            background: rgba(255,255,255,.7);
            font-size: .78rem;
            white-space: nowrap;
          }
          .edit-lib-cta {
            margin-bottom: 8px;
            border-radius: 14px;
            min-height: 46px;
            font-weight: 600;
          }
          .edit-finish-row {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;
          }
          .edit-compose {
            display: flex;
            gap: 8px;
            align-items: center;
          }
          .edit-attach-btn {
            width: 42px; height: 42px; border-radius: 50%;
            border: 1px solid var(--line-strong);
            display: grid; place-items: center;
            background: rgba(255,255,255,.75);
            flex-shrink: 0;
          }
          .edit-input { flex: 1; min-height: 44px; border-radius: 999px; }
          .edit-send { width: 48px; padding: 0; flex-shrink: 0; border-radius: 50%; }
        `}</style>
      </div>
    </PhonePortal>
  )
}

export function resolveChatAction(text: string): PipelineOp | null {
  return detectReviseOp(text)
}
