import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Download, Sparkles } from 'lucide-react'
import { FlowContinuity } from '../components/FlowContinuity'
import { StepRail } from '../components/StepRail'
import { EXAMPLE_RENDERS } from '../data/exampleRenders'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { downloadImage } from '../lib/download'
import { opLabel } from '../lib/xianggong'
import type { RenderResult } from '../types'

export function RendersPage() {
  const navigate = useNavigate()
  const { project, setStep, setActiveRender, addRender } = useProject()
  const { t } = useLocale()
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    setStep('renders')
  }, [setStep])

  const active =
    project.renders.find((r) => r.id === project.activeRenderId) ??
    project.renders[0]

  function loadExamples() {
    const samples: RenderResult[] = Object.values(EXAMPLE_RENDERS).map((ex, i) => ({
      id: `rd-example-${i}`,
      title: ex.label,
      roomId: `sample-${ex.roomType}`,
      roomName: ex.label.split(' · ')[0],
      prompt: `示例效果：${ex.label}`,
      styleIds: [],
      imageUrl: ex.src,
      preview: {
        palette: ['#E8DFD0', '#8B7355', '#2C2A26'],
        mood: '示例空间光影',
        furnishings: ['软装陈设'],
        styleLabel: ex.label,
      },
      status: 'ready',
      createdAt: Date.now() - i * 1000,
    }))
    samples.forEach((r) => addRender(r))
  }

  async function handleDownload(render: RenderResult) {
    if (!render.imageUrl || downloading) return
    setDownloading(true)
    try {
      const safe = `${render.roomName}-${render.preview.styleLabel ?? 'effect'}`.replace(
        /[^\w\u4e00-\u9fa5-]+/g,
        '_',
      )
      await downloadImage(render.imageUrl, `zhaijing-${safe}.jpg`)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <main className="page">
      <StepRail step="renders" phase="part3" />
      <button className="back-link" onClick={() => navigate('/studio')}>
        <ArrowLeft size={16} /> {t('part3.back')}
      </button>
      <p className="brand muted" style={{ marginBottom: 6 }}>
        {t('part3.brand')}
      </p>
      <h1 className="h2">满意最终效果？下载或选产品用料</h1>
      <p className="lead" style={{ marginBottom: 14 }}>
        承接扫描空间与生成效果：可下载成图；或点选相关产品用料，再连接商家看介绍与报价。
      </p>
      {active?.imageUrl && (
        <FlowContinuity
          partLabel={t('part3.continuityPart')}
          title={t('part3.continuityTitle')}
          baselineLabel={t('part3.continuityBaseline')}
          baselineImage={active.imageUrl}
        />
      )}

      {project.renders.length === 0 ? (
        <section className="panel empty" style={{ padding: 20 }}>
          <p className="lead" style={{ textAlign: 'center' }}>
            {t('part3.empty')}
          </p>
          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 12 }}
            onClick={() => navigate('/studio')}
          >
            {t('part3.goStudio')}
          </button>
          <button
            className="btn btn-ghost btn-block"
            style={{ marginTop: 8 }}
            onClick={loadExamples}
          >
            <Sparkles size={16} />
            {t('part3.loadExamples')}
          </button>
          <div className="example-preview">
            {Object.values(EXAMPLE_RENDERS)
              .slice(0, 3)
              .map((ex) => (
                <figure key={ex.src}>
                  <img src={ex.src} alt={ex.label} />
                  <figcaption>{ex.label}</figcaption>
                </figure>
              ))}
          </div>
        </section>
      ) : (
        <>
          {active && (
            <RenderHero
              render={active}
              downloading={downloading}
              onDownload={() => void handleDownload(active)}
              onMaterials={() => navigate(`/materials/${active.id}`)}
            />
          )}
          <div className="render-grid">
            {project.renders.map((r) => (
              <button
                key={r.id}
                className={`thumb ${r.id === active?.id ? 'on' : ''}`}
                onClick={() => setActiveRender(r.id)}
              >
                <RenderSwatch render={r} />
                <span>{r.roomName}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <style>{`
        .back-link {
          display: inline-flex; align-items: center; gap: 6px;
          margin-bottom: 10px; color: var(--ink-soft); font-size: .9rem;
        }
        .render-hero {
          padding: 0; overflow: hidden; margin-bottom: 14px;
        }
        .render-visual {
          position: relative;
          min-height: 260px;
          color: #f7f3ea;
          background: #2a2a28;
        }
        .render-visual img {
          width: 100%;
          height: 280px;
          object-fit: cover;
          display: block;
        }
        .render-caption {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          padding: 18px;
          background: linear-gradient(180deg, transparent, rgba(26,28,25,.72));
        }
        .render-caption h3 {
          margin: 0 0 6px;
          font-family: var(--font-display);
          font-size: 1.35rem;
        }
        .render-meta { margin: 0; font-size: .86rem; opacity: .92; max-width: 95%; }
        .furnish {
          display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;
        }
        .furnish span {
          padding: 4px 8px; border-radius: 999px;
          background: rgba(255,255,255,.16); font-size: .72rem;
        }
        .hero-compare {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          padding: 10px 12px 0;
        }
        .hero-compare figure { margin: 0; }
        .hero-compare img {
          width: 100%; height: 88px; object-fit: cover;
          border-radius: 10px; display: block;
        }
        .hero-compare figcaption {
          margin-top: 4px; font-size: .72rem; color: var(--ink-soft); text-align: center;
        }
        .render-actions {
          padding: 12px 14px;
          display: grid;
          gap: 8px;
        }
        .render-actions-row {
          display: flex;
          gap: 8px;
        }
        .part3-choice {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .render-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        .thumb {
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.5);
          padding: 0;
          text-align: left;
        }
        .thumb.on { outline: 2px solid var(--accent); }
        .thumb span {
          display: block; padding: 6px 8px; font-size: .75rem;
        }
        .swatch {
          height: 78px;
          width: 100%;
          object-fit: cover;
          display: block;
          background: #d8d2c4;
        }
        .example-preview {
          display: grid;
          grid-template-columns: 1fr;
          gap: 10px;
          margin-top: 16px;
        }
        .example-preview figure {
          margin: 0;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid var(--line);
        }
        .example-preview img {
          width: 100%;
          height: 140px;
          object-fit: cover;
        }
        .example-preview figcaption {
          padding: 8px 10px;
          font-size: .82rem;
          color: var(--ink-soft);
        }
      `}</style>
    </main>
  )
}

function RenderSwatch({ render }: { render: RenderResult }) {
  if (render.imageUrl && render.status === 'ready') {
    return <img className="swatch" src={render.imageUrl} alt={render.title} />
  }
  const [a, b, c] = render.preview.palette
  return (
    <div
      className="swatch"
      style={{
        background: `
          radial-gradient(circle at 30% 20%, ${a}, transparent 45%),
          linear-gradient(145deg, ${b}, ${c})
        `,
        opacity: render.status === 'ready' ? 1 : 0.45,
      }}
    />
  )
}

function RenderHero({
  render,
  downloading,
  onDownload,
  onMaterials,
}: {
  render: RenderResult
  downloading: boolean
  onDownload: () => void
  onMaterials: () => void
}) {
  const { t } = useLocale()
  const ready = render.status === 'ready' && !!render.imageUrl
  return (
    <section className="panel render-hero">
      <div className="render-visual">
        {ready ? (
          <img src={render.imageUrl} alt={render.title} />
        ) : (
          <div
            style={{
              minHeight: 260,
              background: `linear-gradient(135deg, ${render.preview.palette.join(',')})`,
            }}
          />
        )}
        <div className="render-caption">
          <h3>{render.title}</h3>
          <p className="render-meta">
            {ready
              ? `${opLabel(render.pipeline ?? 'depth_render')} · ${render.preview.mood} · ${render.preview.styleLabel ?? render.prompt}`
              : t('part3.generating')}
          </p>
          {render.preview.furnishings.length > 0 && ready && (
            <div className="furnish">
              {render.preview.furnishings.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      {render.referenceUrl && render.imageUrl && ready && (
        <div className="hero-compare">
          <figure>
            <img src={render.referenceUrl} alt={t('part3.before')} />
            <figcaption>{render.parentId ? t('part3.before') : t('part3.ref')}</figcaption>
          </figure>
          <figure>
            <img src={render.imageUrl} alt={t('part3.result')} />
            <figcaption>{t('part3.result')}</figcaption>
          </figure>
        </div>
      )}
      <div className="render-actions">
        <div className="part3-choice">
          <button
            className="btn btn-primary"
            disabled={!ready || downloading}
            onClick={onDownload}
          >
            <Download size={16} />
            {downloading ? t('part3.downloading') : '下载效果图'}
          </button>
          <button
            className="btn btn-accent"
            disabled={!ready}
            onClick={onMaterials}
          >
            <ClipboardList size={16} />
            选产品用料
          </button>
        </div>
        <button
          className="btn btn-ghost btn-block"
          disabled={!ready}
          onClick={onMaterials}
        >
          用料对接商家 · 查看报价与介绍
        </button>
      </div>
    </section>
  )
}
