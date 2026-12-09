import { ImagePlus, Library, Sparkles, Trash2 } from 'lucide-react'
import { FURNITURE_BY_SPACE, SPACE_TYPES } from '../data/renderForm'
import { WEB_INSPIRATIONS } from '../lib/mockAi'
import type { StyleReference } from '../types'

interface Props {
  spaceType: string
  onSpaceType: (id: string) => void
  furniture: string[]
  onToggleFurniture: (name: string) => void
  styleRefs: StyleReference[]
  selectedStyleId: string | null
  onSelectStyle: (id: string) => void
  onUploadStyle: (files: FileList | null) => void
  onRemoveStyle: (id: string) => void
  onPickInspiration: (insp: (typeof WEB_INSPIRATIONS)[number]) => void
  onOpenLibrary?: () => void
  busy: boolean
  onGenerate: () => void
  roomHint?: string
}

export function RenderConfigForm({
  spaceType,
  onSpaceType,
  furniture,
  onToggleFurniture,
  styleRefs,
  selectedStyleId,
  onSelectStyle,
  onUploadStyle,
  onRemoveStyle,
  onPickInspiration,
  onOpenLibrary,
  busy,
  onGenerate,
  roomHint,
}: Props) {
  const furnitureOpts = FURNITURE_BY_SPACE[spaceType] ?? FURNITURE_BY_SPACE.other

  return (
    <section className="panel render-form">
      <div className="form-head">
        <div>
          <p className="brand muted" style={{ margin: 0, fontSize: '.8rem' }}>
            AI 渲染
          </p>
          <h2 className="h2" style={{ margin: '2px 0 0' }}>
            毛坯设计
          </h2>
        </div>
        {roomHint && <span className="chip">基于 {roomHint}</span>}
      </div>

      <div className="form-block">
        <strong>模型选择</strong>
        <div className="model-card">
          <div className="row space-between">
            <span className="model-name">宅境 Depth 2.5</span>
            <span className="new-tag">NEW</span>
          </div>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            锁定整屋 CAD / 三维结构后，按参考风格精准生成编辑
          </p>
        </div>
      </div>

      <div className="form-block">
        <strong>空间类型</strong>
        <div className="chip-grid">
          {SPACE_TYPES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`sel-chip ${spaceType === s.id ? 'on' : ''}`}
              onClick={() => onSpaceType(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="form-block">
        <div className="row space-between">
          <strong>家具清单</strong>
          <span className="muted" style={{ fontSize: '.75rem' }}>
            可多选
          </span>
        </div>
        <div className="chip-grid">
          {furnitureOpts.map((name) => (
            <button
              key={name}
              type="button"
              className={`sel-chip ${furniture.includes(name) ? 'on' : ''}`}
              onClick={() => onToggleFurniture(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="form-block">
        <div className="row space-between">
          <strong>设计风格</strong>
          {onOpenLibrary && (
            <button type="button" className="lib-link" onClick={onOpenLibrary}>
              <Library size={14} /> 素材库
            </button>
          )}
        </div>
        <p className="muted" style={{ margin: '4px 0 8px', fontSize: '.82rem' }}>
          点选 / 上传喜欢的图，或搜索客户效果图素材库
        </p>
        <div className="style-rail">
          <label className="style-add">
            <ImagePlus size={22} />
            <span>上传</span>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => onUploadStyle(e.target.files)}
            />
          </label>
          {WEB_INSPIRATIONS.map((insp) => {
            const selected = styleRefs.some((r) => r.dataUrl === insp.src)
            return (
              <button
                key={insp.id}
                type="button"
                className={`style-card ${selected ? 'on' : ''}`}
                onClick={() => onPickInspiration(insp)}
              >
                <img src={insp.src} alt={insp.name} />
              </button>
            )
          })}
          {styleRefs
            .filter((r) => !WEB_INSPIRATIONS.some((i) => i.src === r.dataUrl))
            .map((ref) => (
              <div
                key={ref.id}
                className={`style-card uploaded ${selectedStyleId === ref.id ? 'on' : ''}`}
              >
                <button type="button" className="style-pick" onClick={() => onSelectStyle(ref.id)}>
                  <img src={ref.dataUrl} alt={ref.name} />
                </button>
                <button
                  type="button"
                  className="style-del"
                  aria-label="删除"
                  onClick={() => onRemoveStyle(ref.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
        </div>
      </div>

      <div className="generate-bar">
        <div className="out-meta">
          <strong>2K 高清 · 1 张</strong>
          <span className="muted">按三维结构出图</span>
        </div>
        <button
          type="button"
          className="btn btn-accent gen-btn"
          disabled={busy || styleRefs.length === 0}
          onClick={onGenerate}
        >
          <Sparkles size={16} />
          生成
        </button>
      </div>

      <style>{`
        .render-form { padding: 14px; margin: 14px 0; }
        .form-head {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 10px; margin-bottom: 12px;
        }
        .form-block { margin-top: 14px; }
        .form-block > strong, .form-block .row > strong {
          display: block; margin-bottom: 8px; font-size: .92rem;
        }
        .lib-link {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: .78rem; font-weight: 600; color: var(--accent);
        }
        .model-card {
          padding: 12px;
          border-radius: 12px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.5);
        }
        .model-name { font-weight: 600; }
        .new-tag {
          font-size: .65rem; font-weight: 700;
          padding: 2px 6px; border-radius: 6px;
          background: var(--accent); color: #fff;
        }
        .chip-grid {
          display: flex; flex-wrap: wrap; gap: 8px;
        }
        .sel-chip {
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.45);
          font-size: .82rem;
        }
        .sel-chip.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 600;
        }
        .style-rail {
          display: flex; gap: 8px; overflow-x: auto;
          padding-bottom: 4px;
          -webkit-overflow-scrolling: touch;
        }
        .style-add, .style-card {
          flex: 0 0 88px;
          width: 88px; height: 88px;
          border-radius: 12px;
          border: 1px dashed var(--line-strong);
          overflow: hidden;
          position: relative;
          padding: 0;
          background: rgba(255,255,255,.4);
        }
        .style-add {
          display: grid; place-items: center; gap: 2px;
          color: var(--ink-soft); font-size: .72rem;
        }
        .style-card { border-style: solid; }
        .style-card.on { outline: 2px solid var(--accent); }
        .style-card img, .style-pick img {
          width: 100%; height: 100%; object-fit: cover; display: block;
        }
        .style-pick {
          width: 100%; height: 100%; padding: 0; border: none; background: none;
        }
        .style-del {
          position: absolute; top: 4px; right: 4px;
          width: 22px; height: 22px; border-radius: 50%;
          background: rgba(26,28,25,.7); color: #fff;
          display: grid; place-items: center;
        }
        .generate-bar {
          margin-top: 16px;
          display: flex; align-items: center; gap: 10px;
          padding-top: 12px;
          border-top: 1px solid var(--line);
        }
        .out-meta { flex: 1; display: grid; gap: 2px; }
        .out-meta strong { font-size: .9rem; }
        .out-meta span { font-size: .75rem; }
        .gen-btn {
          min-width: 112px;
          border-radius: 14px;
        }
      `}</style>
    </section>
  )
}
