import { useMemo, useState } from 'react'
import { Search, Upload, X } from 'lucide-react'
import { PhonePortal } from './PhonePortal'
import {
  LIBRARY_FILTERS,
  searchAssets,
  type LibraryAsset,
} from '../data/assetLibrary'

interface Props {
  open: boolean
  onClose: () => void
  roomType?: string
  roomName?: string
  onPickAsset: (asset: LibraryAsset) => void
  onUpload: (files: FileList | null) => void
  busy?: boolean
}

export function AssetLibraryDialog({
  open,
  onClose,
  roomType,
  roomName,
  onPickAsset,
  onUpload,
  busy,
}: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<string>('全部')
  const [picked, setPicked] = useState<LibraryAsset | null>(null)

  const results = useMemo(
    () => searchAssets(query, filter, roomType),
    [query, filter, roomType],
  )

  if (!open) return null

  return (
    <PhonePortal>
    <div className="lib-root" role="dialog" aria-modal="true" aria-label="素材库">
      <button className="lib-backdrop" aria-label="关闭" onClick={onClose} />
      <div className="lib-sheet">
        <header className="lib-head">
          <div>
            <p className="brand muted" style={{ margin: 0, fontSize: '.8rem' }}>
              宅境 · 素材库
            </p>
            <h2 className="h2" style={{ margin: '2px 0 0', fontSize: '1.15rem' }}>
              查找喜欢的图，放到{roomName ? `「${roomName}」` : '我家空间'}
            </h2>
          </div>
          <button className="lib-close" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </header>

        <div className="lib-search">
          <Search size={16} />
          <input
            className="field lib-input"
            placeholder="搜索：客户效果图、客厅、侘寂、北欧…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="lib-filters">
          {LIBRARY_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              className={`lib-filter ${filter === f ? 'on' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="lib-upload-row">
          <label className="btn btn-ghost upload-inline">
            <Upload size={16} />
            上传我突然喜欢的图
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                onUpload(e.target.files)
                e.target.value = ''
              }}
            />
          </label>
        </div>

        <div className="lib-grid">
          {results.length === 0 && (
            <p className="muted" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
              没有找到相关图，试试「客户效果图」或换个关键词
            </p>
          )}
          {results.map((asset) => (
            <button
              key={asset.id}
              type="button"
              className={`lib-card ${picked?.id === asset.id ? 'on' : ''}`}
              onClick={() => setPicked(asset)}
            >
              <img src={asset.src} alt={asset.title} />
              <div className="lib-card-meta">
                <strong>{asset.title}</strong>
                <span>
                  {asset.source}
                  {asset.client ? ` · ${asset.client}` : ''}
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="lib-footer">
          <button className="btn btn-ghost grow" onClick={onClose}>
            取消
          </button>
          <button
            className="btn btn-accent grow"
            disabled={!picked || busy}
            onClick={() => {
              if (!picked) return
              onPickAsset(picked)
            }}
          >
            用到我家空间
          </button>
        </div>
      </div>

      <style>{`
        .lib-root {
          position: absolute; inset: 0; z-index: 85;
          display: grid; place-items: end center;
        }
        .lib-backdrop {
          position: absolute; inset: 0;
          background: rgba(26,28,25,.45); border: none; padding: 0;
        }
        .lib-sheet {
          position: relative;
          width: 100%;
          max-width: 100%;
          max-height: 92%;
          background: color-mix(in srgb, var(--paper-2) 94%, white);
          border-radius: 22px 22px 0 0;
          box-shadow: 0 -12px 40px rgba(26,28,25,.2);
          display: flex; flex-direction: column;
          animation: sheet-up .28s ease both;
          padding-bottom: calc(10px + var(--safe-b));
        }
        @keyframes sheet-up {
          from { transform: translateY(24px); opacity: 0; }
          to { transform: none; opacity: 1; }
        }
        .lib-head {
          display: flex; justify-content: space-between; gap: 12px;
          padding: 16px 16px 10px;
          border-bottom: 1px solid var(--line);
        }
        .lib-close {
          width: 36px; height: 36px; border-radius: 50%;
          display: grid; place-items: center;
          background: rgba(26,28,25,.06);
        }
        .lib-search {
          margin: 12px 16px 0;
          display: flex; align-items: center; gap: 8px;
          padding: 0 12px;
          border: 1px solid var(--line-strong);
          border-radius: 14px;
          background: rgba(255,255,255,.55);
        }
        .lib-input {
          border: none !important;
          box-shadow: none !important;
          background: transparent !important;
          padding-left: 0;
        }
        .lib-filters {
          display: flex; gap: 6px; overflow-x: auto;
          padding: 10px 16px 0;
        }
        .lib-filter {
          flex: 0 0 auto;
          padding: 6px 12px;
          border-radius: 999px;
          border: 1px solid var(--line);
          font-size: .78rem;
          background: rgba(255,255,255,.45);
        }
        .lib-filter.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 600;
        }
        .lib-upload-row { padding: 10px 16px 0; }
        .upload-inline {
          min-height: 40px; width: 100%;
          font-size: .85rem;
        }
        .lib-grid {
          flex: 1; overflow: auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          padding: 12px 16px;
          min-height: 220px;
        }
        .lib-card {
          text-align: left;
          padding: 0;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.5);
        }
        .lib-card.on { outline: 2px solid var(--accent); }
        .lib-card img {
          width: 100%; height: 96px; object-fit: cover; display: block;
        }
        .lib-card-meta {
          padding: 8px;
          display: grid; gap: 2px;
        }
        .lib-card-meta strong {
          font-size: .75rem; line-height: 1.3;
        }
        .lib-card-meta span {
          font-size: .68rem; color: var(--ink-soft);
        }
        .lib-footer {
          display: flex; gap: 8px;
          padding: 10px 16px 12px;
          border-top: 1px solid var(--line);
        }
      `}</style>
    </div>
    </PhonePortal>
  )
}
