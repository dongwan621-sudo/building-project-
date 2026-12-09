import { useMemo, useRef, useState } from 'react'
import { Camera, Check, Globe2, ImagePlus, Search, Sparkles } from 'lucide-react'
import {
  REPLACE_ITEM_OPTIONS,
  getReplaceOption,
  searchWebItems,
  type ReplaceItemId,
} from '../data/itemSearch'
import { isNativeApp, takePhotoDataUrl } from '../lib/nativeApp'

interface Props {
  roomName: string
  currentImage?: string | null
  busy: boolean
  onReplace: (params: {
    itemLabel: string
    fromLabel: string
    toLabel: string
    likedItemUrl: string
    focusCategory: string
  }) => void
}

type SourceTab = 'search' | 'photo' | 'upload'

/** 点选沙发/地毯 → 搜索区（拍照 / 上传 / 上网查找）→ 确定生成最终效果 */
export function FurnitureReplacePanel({
  roomName,
  currentImage,
  busy,
  onReplace,
}: Props) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const uploadRef = useRef<HTMLInputElement>(null)
  const [itemId, setItemId] = useState<ReplaceItemId>('sofa')
  const [tab, setTab] = useState<SourceTab>('search')
  const [query, setQuery] = useState('')
  const [likedUrl, setLikedUrl] = useState<string | null>(null)
  const [pickedName, setPickedName] = useState<string | null>(null)

  const opt = getReplaceOption(itemId)
  const webHits = useMemo(() => searchWebItems(itemId, query), [itemId, query])

  function readFile(files: FileList | null, label: string) {
    if (!files?.length) return
    const file = files[0]
    const reader = new FileReader()
    reader.onload = () => {
      setLikedUrl(String(reader.result))
      setPickedName(label)
    }
    reader.readAsDataURL(file)
  }

  function pickWeb(src: string, name: string) {
    setLikedUrl(src)
    setPickedName(name)
  }

  return (
    <section className="panel replace-panel">
      <p className="kicker">局部替换 · 搜索喜欢的单品</p>
      <strong>不喜欢效果里的哪一件？先点选品类</strong>
      <p className="muted" style={{ margin: '6px 0 0', fontSize: '.82rem' }}>
        点选沙发或地毯进入搜索区：可拍照、相册上传，或上网查找一款，再点确定生成最终效果。
      </p>

      {currentImage && (
        <div className="current-wrap">
          <img src={currentImage} alt="当前效果" />
          <span>「{roomName}」当前效果</span>
        </div>
      )}

      <div className="chip-row" role="listbox" aria-label="替换品类">
        {REPLACE_ITEM_OPTIONS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="option"
            aria-selected={itemId === f.id}
            className={`sel ${itemId === f.id ? 'on' : ''}`}
            disabled={busy}
            onClick={() => {
              setItemId(f.id)
              setLikedUrl(null)
              setPickedName(null)
              setQuery('')
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="search-zone">
        <p className="zone-title">搜索区 · {opt.label}</p>
        <div className="source-tabs">
          <button
            type="button"
            className={tab === 'search' ? 'on' : ''}
            disabled={busy}
            onClick={() => setTab('search')}
          >
            <Globe2 size={14} /> 上网查找
          </button>
          <button
            type="button"
            className={tab === 'photo' ? 'on' : ''}
            disabled={busy}
            onClick={() => setTab('photo')}
          >
            <Camera size={14} /> 拍照
          </button>
          <button
            type="button"
            className={tab === 'upload' ? 'on' : ''}
            disabled={busy}
            onClick={() => setTab('upload')}
          >
            <ImagePlus size={14} /> 相册上传
          </button>
        </div>

        {tab === 'search' && (
          <>
            <label className="search-field">
              <Search size={16} />
              <input
                type="search"
                value={query}
                disabled={busy}
                placeholder={opt.searchPlaceholder}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="web-grid">
              {webHits.map((hit) => {
                const on = likedUrl === hit.src && pickedName === hit.name
                return (
                  <button
                    key={hit.id}
                    type="button"
                    className={`web-card ${on ? 'on' : ''}`}
                    disabled={busy}
                    onClick={() => pickWeb(hit.src, hit.name)}
                  >
                    <img src={hit.src} alt={hit.name} />
                    <span className="name">{hit.name}</span>
                    <span className="meta">
                      {hit.source} · {hit.priceHint}
                    </span>
                    {on && (
                      <em className="picked">
                        <Check size={12} /> 已选
                      </em>
                    )}
                  </button>
                )
              })}
              {webHits.length === 0 && (
                <p className="muted" style={{ gridColumn: '1 / -1', margin: 0 }}>
                  未找到匹配结果，换个关键词或改用拍照/上传。
                </p>
              )}
            </div>
          </>
        )}

        {tab === 'photo' && (
          <>
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) =>
                readFile(e.target.files, `拍照的${opt.label}`)
              }
            />
            <button
              type="button"
              className="upload-liked"
              disabled={busy}
              onClick={() => {
                void (async () => {
                  if (isNativeApp()) {
                    const dataUrl = await takePhotoDataUrl()
                    if (dataUrl) {
                      setLikedUrl(dataUrl)
                      setPickedName(`拍照的${opt.label}`)
                      return
                    }
                  }
                  cameraRef.current?.click()
                })()
              }}
            >
              {likedUrl && pickedName?.startsWith('拍照') ? (
                <img src={likedUrl} alt="拍照单品" />
              ) : (
                <>
                  <Camera size={22} />
                  <span>拍摄你喜欢的{opt.label}</span>
                </>
              )}
            </button>
          </>
        )}

        {tab === 'upload' && (
          <>
            <input
              ref={uploadRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) =>
                readFile(e.target.files, `相册里的${opt.label}`)
              }
            />
            <button
              type="button"
              className="upload-liked"
              disabled={busy}
              onClick={() => uploadRef.current?.click()}
            >
              {likedUrl && pickedName?.startsWith('相册') ? (
                <img src={likedUrl} alt="上传单品" />
              ) : (
                <>
                  <ImagePlus size={22} />
                  <span>从相册选择喜欢的{opt.label}</span>
                </>
              )}
            </button>
          </>
        )}
      </div>

      {likedUrl && (
        <div className="picked-bar">
          <img src={likedUrl} alt="" />
          <div>
            <strong>已选 · 准备替换</strong>
            <p className="muted">
              {pickedName ?? opt.to} · 将替换「{opt.from}」
            </p>
          </div>
        </div>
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
            toLabel: pickedName ?? opt.to,
            likedItemUrl: likedUrl,
            focusCategory: opt.focusCategory,
          })
        }}
      >
        <Check size={16} />
        <Sparkles size={14} />
        确定 · 替换{opt.label}并生成最终效果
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
          width: 100%; height: 120px; object-fit: cover; display: block;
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
          padding: 10px 16px; border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          font-size: .9rem;
        }
        .sel.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 700;
        }
        .search-zone {
          margin-top: 14px;
          padding: 12px;
          border-radius: 16px;
          border: 1px solid var(--line);
          background: color-mix(in srgb, var(--accent-soft) 28%, white);
        }
        .zone-title {
          margin: 0 0 10px;
          font-size: .82rem;
          font-weight: 700;
          color: var(--ink-soft);
        }
        .source-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
          margin-bottom: 12px;
        }
        .source-tabs button {
          display: inline-flex; align-items: center; justify-content: center; gap: 4px;
          padding: 8px 4px;
          border-radius: 10px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.65);
          font-size: .72rem;
          font-weight: 600;
        }
        .source-tabs button.on {
          border-color: var(--accent);
          background: #fff;
          color: var(--accent);
        }
        .search-field {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid var(--line-strong);
          background: #fff;
          margin-bottom: 10px;
          color: var(--ink-soft);
        }
        .search-field input {
          flex: 1;
          border: 0;
          outline: none;
          background: transparent;
          font-size: .88rem;
        }
        .web-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .web-card {
          text-align: left;
          padding: 0;
          border-radius: 12px;
          border: 1.5px solid var(--line);
          background: #fff;
          overflow: hidden;
          position: relative;
        }
        .web-card.on { border-color: var(--accent); }
        .web-card img {
          width: 100%; height: 72px; object-fit: cover; display: block;
        }
        .web-card .name {
          display: block;
          padding: 6px 8px 0;
          font-size: .75rem;
          font-weight: 700;
        }
        .web-card .meta {
          display: block;
          padding: 2px 8px 8px;
          font-size: .68rem;
          color: var(--ink-soft);
        }
        .web-card .picked {
          position: absolute; top: 6px; right: 6px;
          display: inline-flex; align-items: center; gap: 2px;
          padding: 2px 6px;
          border-radius: 999px;
          background: var(--accent);
          color: #fff;
          font-size: .65rem;
          font-style: normal;
          font-weight: 700;
        }
        .upload-liked {
          width: 100%;
          min-height: 96px;
          border-radius: 14px;
          border: 1.5px dashed var(--line-strong);
          background: rgba(255,255,255,.7);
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
        .picked-bar {
          margin-top: 12px;
          display: flex; gap: 10px; align-items: center;
          padding: 10px;
          border-radius: 14px;
          border: 1px solid var(--accent);
          background: var(--accent-soft);
        }
        .picked-bar img {
          width: 56px; height: 56px; border-radius: 10px; object-fit: cover;
        }
        .picked-bar strong { display: block; font-size: .88rem; }
        .picked-bar p { margin: 2px 0 0; font-size: .75rem; }
      `}</style>
    </section>
  )
}
