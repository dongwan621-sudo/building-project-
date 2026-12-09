import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react'
import {
  FURNITURE_SWAP_OPTIONS,
  STYLE_VARIANTS,
  getAiTool,
  type AiToolId,
} from '../data/aiTools'
import { EXAMPLE_RENDERS } from '../data/exampleRenders'
import { useProject } from '../context/ProjectContext'
import {
  fileToDataUrl,
  simulateDepthPipeline,
  simulateRevise,
} from '../lib/mockAi'
import type { StyleReference } from '../types'

export function AiToolPage() {
  const { toolId } = useParams<{ toolId: string }>()
  const tool = getAiTool(toolId)
  const navigate = useNavigate()
  const { project, addStyleRef, addRender, addMessage } = useProject()
  const fileRef = useRef<HTMLInputElement>(null)

  const [sourceUrl, setSourceUrl] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [label, setLabel] = useState('')
  const [selectedStyle, setSelectedStyle] = useState(STYLE_VARIANTS[0].id)
  const [selectedFurn, setSelectedFurn] = useState(FURNITURE_SWAP_OPTIONS[1].id)
  const [styleResults, setStyleResults] = useState<
    { id: string; label: string; src: string }[]
  >([])
  const [compare, setCompare] = useState(52)

  const furnOpt = useMemo(
    () => FURNITURE_SWAP_OPTIONS.find((f) => f.id === selectedFurn)!,
    [selectedFurn],
  )

  if (!tool) {
    return (
      <main className="page">
        <p>未找到该工具</p>
        <Link to="/">返回首页</Link>
      </main>
    )
  }

  async function onPickFile(files: FileList | null) {
    if (!files?.length) return
    const url = await fileToDataUrl(files[0])
    setSourceUrl(url)
    setResultUrl(null)
    setStyleResults([])
  }

  function useDemoSource() {
    const demo =
      tool!.id === 'renovation'
        ? EXAMPLE_RENDERS.bedroomModern.src
        : tool!.id === 'furniture-swap'
          ? EXAMPLE_RENDERS.livingNordic.src
          : tool!.id === 'shell-design'
            ? '/tools/shell-bare.svg'
            : project.renders.find((r) => r.imageUrl)?.imageUrl ??
              EXAMPLE_RENDERS.livingNordic.src
    setSourceUrl(demo)
    setResultUrl(null)
    setStyleResults([])
  }

  async function runGenerate() {
    if (busy) return
    const base =
      sourceUrl ??
      project.renders.find((r) => r.imageUrl)?.imageUrl ??
      EXAMPLE_RENDERS.livingNordic.src
    if (!sourceUrl) setSourceUrl(base)

    setBusy(true)
    setProgress(0)
    setLabel('准备中…')
    try {
      if (tool!.id === 'style-transfer') {
        for await (const step of simulateDepthPipeline()) {
          setProgress(step.progress)
          setLabel(step.label)
        }
        const variants = STYLE_VARIANTS.map((v) => ({ ...v }))
        setStyleResults(variants)
        setResultUrl(variants.find((v) => v.id === selectedStyle)?.src ?? variants[0].src)
        saveToProject(
          tool!.id,
          `风格转换：保留布局生成多风格`,
          variants[0].src,
          base,
        )
      } else if (tool!.id === 'furniture-swap') {
        for await (const step of simulateRevise('precise_redraw')) {
          setProgress(step.progress)
          setLabel(`${furnOpt.to} · ${step.label}`)
        }
        const out =
          selectedFurn === 'chair'
            ? EXAMPLE_RENDERS.livingWabi.src
            : selectedFurn === 'sofa'
              ? EXAMPLE_RENDERS.livingNordic.src
              : EXAMPLE_RENDERS.kitchenWood.src
        setResultUrl(out)
        saveToProject(
          tool!.id,
          `家具替换：${furnOpt.from} → ${furnOpt.to}`,
          out,
          base,
        )
      } else if (tool!.id === 'renovation') {
        for await (const step of simulateDepthPipeline()) {
          setProgress(step.progress)
          setLabel(`旧房改造 · ${step.label}`)
        }
        const out =
          base === EXAMPLE_RENDERS.bedroomModern.src
            ? EXAMPLE_RENDERS.livingWabi.src
            : EXAMPLE_RENDERS.bedroomModern.src
        setResultUrl(out)
        saveToProject(tool!.id, '旧房改造效果', out, base)
      } else {
        // shell-design
        for await (const step of simulateDepthPipeline()) {
          setProgress(step.progress)
          setLabel(`毛坯设计 · ${step.label}`)
        }
        const style = STYLE_VARIANTS.find((s) => s.id === selectedStyle) ?? STYLE_VARIANTS[0]
        setResultUrl(style.src)
        saveToProject(tool!.id, `毛坯设计 · ${style.label}`, style.src, base)
      }
    } finally {
      setBusy(false)
      setProgress(0)
      setLabel('')
    }
  }

  function saveToProject(
    id: AiToolId,
    title: string,
    imageUrl: string,
    referenceUrl: string,
  ) {
    const ref: StyleReference = {
      id: `st-tool-${Date.now()}`,
      name: title,
      dataUrl: referenceUrl,
      tags: [tool!.title, id],
      uploadedAt: Date.now(),
    }
    addStyleRef(ref)
    const room = project.floorPlan?.rooms[0]
    addRender({
      id: `rd-tool-${Date.now()}`,
      title,
      roomId: room?.id ?? 'tool-room',
      roomName: room?.name ?? 'AI设计',
      prompt: title,
      styleIds: [ref.id],
      imageUrl,
      referenceUrl,
      pipeline:
        id === 'furniture-swap'
          ? 'precise_redraw'
          : id === 'style-transfer'
            ? 'depth_render'
            : 'depth_render',
      preview: {
        palette: ['#d9d2c5', '#8a8578', '#2f6b5a'],
        mood: tool!.title,
        furnishings: [],
        styleLabel: tool!.title,
      },
      status: 'ready',
      createdAt: Date.now(),
    })
    addMessage({
      id: `m-${Date.now()}`,
      role: 'assistant',
      content: `「${tool!.title}」已完成：${title}。可继续微调，或去下载 / 选料。`,
      createdAt: Date.now(),
      attachments: [imageUrl],
    })
  }

  const showCompare =
    tool.id === 'renovation' && sourceUrl && resultUrl

  return (
    <main className="page tool-page">
      <header className="tool-head">
        <button
          type="button"
          className="back"
          onClick={() => navigate(tool.id === 'shell-design' ? '/studio' : '/ai')}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="brand muted" style={{ margin: 0 }}>
            {tool.id === 'shell-design'
              ? '第一部分 · 选参考图出效果'
              : '第二部分 · 局部改图'}
          </p>
          <h1 className="h2" style={{ margin: '2px 0 0' }}>
            {tool.title}
          </h1>
        </div>
      </header>
      <p className="lead" style={{ marginBottom: 14 }}>
        {tool.id === 'furniture-swap'
          ? '上传你喜欢的单品（如沙发），自动替换到当前空间效果并重新出图。'
          : tool.description}
      </p>
      {tool.id === 'shell-design' && project.scanComplete && (
        <button
          type="button"
          className="btn btn-primary btn-block"
          style={{ marginBottom: 12 }}
          onClick={() => navigate('/studio')}
        >
          进入毛坯设计表单（基于已扫描三维）
        </button>
      )}
      {tool.id === 'furniture-swap' &&
        project.renders.some((r) => r.status === 'ready' && r.imageUrl) && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            style={{ marginBottom: 12 }}
            onClick={() => navigate('/studio')}
          >
            在工作室上传喜欢的沙发并自动更换
          </button>
        )}

      <section className="panel upload-panel">
        <div className="row space-between" style={{ marginBottom: 10 }}>
          <strong>
            {tool.id === 'shell-design'
              ? '上传毛坯图'
              : tool.id === 'renovation'
                ? '上传旧房照片'
                : tool.id === 'style-transfer'
                  ? '选择原空间图'
                  : '选择要替换家具的空间图'}
          </strong>
          <button type="button" className="linkish" onClick={useDemoSource}>
            使用演示样例
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => void onPickFile(e.target.files)}
        />
        <button
          type="button"
          className="upload-zone"
          onClick={() => fileRef.current?.click()}
        >
          {sourceUrl ? (
            <img src={sourceUrl} alt="源图" />
          ) : (
            <>
              <ImagePlus size={28} />
              <span>点击上传，或使用示例图</span>
            </>
          )}
        </button>
      </section>

      {tool.id === 'shell-design' && (
        <section className="panel" style={{ padding: 14, marginTop: 12 }}>
          <strong>目标风格</strong>
          <div className="chip-row">
            {STYLE_VARIANTS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`sel ${selectedStyle === s.id ? 'on' : ''}`}
                onClick={() => setSelectedStyle(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {tool.id === 'furniture-swap' && (
        <section className="panel" style={{ padding: 14, marginTop: 12 }}>
          <strong>点选要替换的家具</strong>
          <div className="chip-row">
            {FURNITURE_SWAP_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`sel ${selectedFurn === f.id ? 'on' : ''}`}
                onClick={() => setSelectedFurn(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="muted" style={{ margin: '10px 0 0', fontSize: '.85rem' }}>
            {furnOpt.from} → {furnOpt.to}
          </p>
        </section>
      )}

      {tool.id === 'style-transfer' && styleResults.length > 0 && (
        <section className="panel" style={{ padding: 14, marginTop: 12 }}>
          <strong>一键多风格（布局锁定）</strong>
          <div className="style-grid">
            {styleResults.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`style-tile ${resultUrl === s.src ? 'on' : ''}`}
                onClick={() => {
                  setSelectedStyle(s.id)
                  setResultUrl(s.src)
                }}
              >
                <img src={s.src} alt={s.label} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {showCompare && (
        <section className="panel compare" style={{ marginTop: 12 }}>
          <strong>改造对比</strong>
          <div className="compare-stage">
            <img className="after" src={resultUrl!} alt="改造后" />
            <div
              className="before-clip"
              style={{
                clipPath: `inset(0 ${100 - compare}% 0 0)`,
              }}
            >
              <img src={sourceUrl!} alt="改造前" />
            </div>
            <div className="compare-line" style={{ left: `${compare}%` }} />
            <input
              className="compare-range"
              type="range"
              min={8}
              max={92}
              value={compare}
              onChange={(e) => setCompare(Number(e.target.value))}
              aria-label="对比滑杆"
            />
            <span className="tag before-tag">前</span>
            <span className="tag after-tag">后</span>
          </div>
        </section>
      )}

      {resultUrl && !showCompare && tool.id !== 'style-transfer' && (
        <section className="panel" style={{ padding: 12, marginTop: 12 }}>
          <strong>生成结果</strong>
          <img className="result-img" src={resultUrl} alt="结果" />
        </section>
      )}

      {resultUrl && tool.id === 'style-transfer' && (
        <section className="panel" style={{ padding: 12, marginTop: 12 }}>
          <strong>当前风格预览</strong>
          <img className="result-img" src={resultUrl} alt="风格结果" />
        </section>
      )}

      {busy && (
        <section className="panel" style={{ padding: 12, marginTop: 12 }}>
          <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Loader2 size={16} className="spin" />
            {label} {progress}%
          </p>
          <div className="meter">
            <div style={{ width: `${progress}%` }} />
          </div>
        </section>
      )}

      <div className="stack" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="btn btn-accent btn-block"
          disabled={busy}
          onClick={() => void runGenerate()}
        >
          <Sparkles size={16} />
          {tool.id === 'furniture-swap'
            ? '替换家具并生成'
            : tool.id === 'style-transfer'
              ? '一键生成多风格'
              : 'AI 生成效果'}
        </button>
        {project.scanComplete && tool.id === 'shell-design' && (
          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => navigate('/studio')}
          >
            <Wand2 size={16} />
            接着整屋扫描 · 毛坯设计出图
          </button>
        )}
        {resultUrl && (
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => navigate('/renders')}
          >
            去效果图库 / 选料
          </button>
        )}
      </div>

      <style>{`
        .tool-page { padding-bottom: 24px; }
        .tool-head {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 8px;
        }
        .back {
          width: 40px; height: 40px; border-radius: 12px;
          display: grid; place-items: center;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          flex-shrink: 0;
        }
        .upload-panel { padding: 14px; }
        .linkish {
          color: var(--accent);
          font-size: .82rem;
          font-weight: 600;
        }
        .upload-zone {
          width: 100%;
          min-height: 180px;
          border-radius: 16px;
          border: 1.5px dashed var(--line-strong);
          background: rgba(255,255,255,.45);
          display: grid;
          place-items: center;
          gap: 8px;
          color: var(--ink-soft);
          overflow: hidden;
          padding: 0;
        }
        .upload-zone img {
          width: 100%; height: 200px; object-fit: cover; display: block;
        }
        .chip-row {
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;
        }
        .sel {
          padding: 8px 12px; border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.5);
          font-size: .82rem;
        }
        .sel.on {
          background: var(--accent-soft);
          border-color: var(--accent);
          color: var(--accent);
          font-weight: 600;
        }
        .style-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 10px;
        }
        .style-tile {
          padding: 0; text-align: left;
          border-radius: 14px; overflow: hidden;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.55);
        }
        .style-tile.on { outline: 2px solid var(--accent); }
        .style-tile img {
          width: 100%; height: 96px; object-fit: cover; display: block;
        }
        .style-tile span {
          display: block; padding: 8px 10px; font-size: .82rem; font-weight: 600;
        }
        .result-img {
          width: 100%; margin-top: 10px; border-radius: 14px;
          display: block; max-height: 260px; object-fit: cover;
        }
        .meter {
          margin-top: 8px; height: 4px; border-radius: 999px;
          background: rgba(26,28,25,.1); overflow: hidden;
        }
        .meter > div {
          height: 100%; background: var(--accent);
          transition: width .2s ease;
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .compare { padding: 14px; }
        .compare-stage {
          position: relative;
          margin-top: 10px;
          height: 220px;
          border-radius: 14px;
          overflow: hidden;
          background: #111;
        }
        .compare-stage .after {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover;
        }
        .before-clip {
          position: absolute; inset: 0;
        }
        .before-clip img {
          display: block; width: 100%; height: 100%;
          object-fit: cover;
        }
        .compare-line {
          position: absolute; top: 0; bottom: 0; width: 2px;
          background: #fff; transform: translateX(-1px); z-index: 2;
          pointer-events: none;
          box-shadow: 0 0 0 1px rgba(0,0,0,.15);
        }
        .compare-range {
          position: absolute; left: 0; right: 0; bottom: 10px;
          width: 90%; margin: 0 5%; z-index: 3;
        }
        .tag {
          position: absolute; top: 10px; z-index: 2;
          padding: 3px 8px; border-radius: 999px;
          background: rgba(0,0,0,.55); color: #fff;
          font-size: .72rem; font-weight: 600;
        }
        .before-tag { left: 10px; }
        .after-tag { right: 10px; }
      `}</style>
    </main>
  )
}
