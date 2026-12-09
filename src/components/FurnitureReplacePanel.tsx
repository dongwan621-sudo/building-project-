import { useRef, useState } from 'react'
import { ImagePlus, Replace, Sparkles } from 'lucide-react'
import { FURNITURE_SWAP_OPTIONS } from '../data/aiTools'

interface Props {
  roomName: string
  currentImage?: string | null
  busy: boolean
  onReplace: (params: {
    itemLabel: string
    fromLabel: string
    toLabel: string
    likedItemUrl: string
  }) => void
}

/** 第二部分：上传喜欢的单品（如沙发）→ 自动替换到当前效果图 */
export function FurnitureReplacePanel({
  roomName,
  currentImage,
  busy,
  onReplace,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [itemId, setItemId] = useState(FURNITURE_SWAP_OPTIONS[0].id)
  const [likedUrl, setLikedUrl] = useState<string | null>(null)

  const opt = FURNITURE_SWAP_OPTIONS.find((f) => f.id === itemId) ?? FURNITURE_SWAP_OPTIONS[0]

  async function onFile(files: FileList | null) {
    if (!files?.length) return
    const file = files[0]
    const reader = new FileReader()
    reader.onload = () => setLikedUrl(String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <section className="panel replace-panel">
      <p className="kicker">第二部分 · 局部替换</p>
      <strong>想改个别东西？上传喜欢的单品自动更换</strong>
      <p className="muted" style={{ margin: '6px 0 0', fontSize: '.82rem' }}>
        例如换沙发：上传你喜欢的沙发图，系统会在「{roomName}」当前效果里自动替换并重新出图。
      </p>

      {currentImage && (
        <div className="current-wrap">
          <img src={currentImage} alt="当前效果" />
          <span>当前空间效果</span>
        </div>
      )}

      <div className="chip-row">
        {FURNITURE_SWAP_OPTIONS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`sel ${itemId === f.id ? 'on' : ''}`}
            disabled={busy}
            onClick={() => setItemId(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => void onFile(e.target.files)}
      />
      <button
        type="button"
        className="upload-liked"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {likedUrl ? (
          <img src={likedUrl} alt="喜欢的单品" />
        ) : (
          <>
            <ImagePlus size={22} />
            <span>上传喜欢的{opt.label}</span>
          </>
        )}
      </button>

      {likedUrl && (
        <p className="muted" style={{ margin: '8px 0 0', fontSize: '.8rem' }}>
          将把空间里的「{opt.from}」换成你上传的「{opt.to}」款式
        </p>
      )}

      <button
        type="button"
        className="btn btn-accent btn-block"
        style={{ marginTop: 12 }}
        disabled={busy || !likedUrl}
        onClick={() => {
          if (!likedUrl) return
          onReplace({
            itemLabel: opt.label,
            fromLabel: opt.from,
            toLabel: opt.to,
            likedItemUrl: likedUrl,
          })
        }}
      >
        <Replace size={16} />
        <Sparkles size={14} />
        自动更换{opt.label}并生成效果
      </button>

      <style>{`
        .replace-panel { padding: 14px; margin-bottom: 12px; }
        .kicker {
          margin: 0 0 8px;
          font-size: .78rem;
          color: var(--accent);
          font-weight: 600;
        }
        .current-wrap {
          margin-top: 12px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--line);
          position: relative;
        }
        .current-wrap img {
          width: 100%; height: 140px; object-fit: cover; display: block;
        }
        .current-wrap span {
          position: absolute; left: 10px; bottom: 10px;
          padding: 3px 8px; border-radius: 999px;
          background: rgba(26,28,25,.7); color: #fff;
          font-size: .72rem; font-weight: 600;
        }
        .chip-row {
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;
        }
        .sel {
          padding: 8px 12px; border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          font-size: .82rem;
        }
        .sel.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 600;
        }
        .upload-liked {
          margin-top: 12px;
          width: 100%;
          min-height: 96px;
          border-radius: 14px;
          border: 1.5px dashed var(--line-strong);
          background: rgba(255,255,255,.5);
          display: grid;
          place-items: center;
          gap: 6px;
          color: var(--ink-soft);
          overflow: hidden;
          padding: 0;
        }
        .upload-liked img {
          width: 100%; height: 120px; object-fit: cover; display: block;
        }
      `}</style>
    </section>
  )
}
