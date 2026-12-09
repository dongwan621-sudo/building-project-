import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Download } from 'lucide-react'
import { StepRail } from '../components/StepRail'
import { useProject } from '../context/ProjectContext'
import type { RenderResult } from '../types'

export function RendersPage() {
  const navigate = useNavigate()
  const { project, setStep, setActiveRender } = useProject()

  useEffect(() => {
    setStep('renders')
  }, [setStep])

  const active =
    project.renders.find((r) => r.id === project.activeRenderId) ??
    project.renders[0]

  return (
    <main className="page">
      <StepRail step="renders" />
      <button className="back-link" onClick={() => navigate('/studio')}>
        <ArrowLeft size={16} /> 返回工作室
      </button>
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 效果图库
      </p>
      <h1 className="h2">三维空间效果图</h1>
      <p className="lead" style={{ marginBottom: 14 }}>
        基于扫描户型与 AI 对话生成的空间效果预览（演示为风格化视觉稿）。
      </p>

      {project.renders.length === 0 ? (
        <section className="panel empty" style={{ padding: 24, textAlign: 'center' }}>
          <p className="lead">还没有效果图</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 12 }}
            onClick={() => navigate('/studio')}
          >
            去 AI 工作室生成
          </button>
        </section>
      ) : (
        <>
          {active && <RenderHero render={active} />}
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
          display: grid;
          place-items: end start;
          padding: 18px;
          color: #f7f3ea;
        }
        .render-visual h3 {
          margin: 0 0 6px;
          font-family: var(--font-display);
          font-size: 1.4rem;
        }
        .render-meta { margin: 0; font-size: .86rem; opacity: .9; max-width: 90%; }
        .furnish {
          display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;
        }
        .furnish span {
          padding: 4px 8px; border-radius: 999px;
          background: rgba(255,255,255,.16); font-size: .72rem;
        }
        .render-actions { padding: 12px 14px; display: flex; gap: 8px; }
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
          height: 72px;
          width: 100%;
        }
      `}</style>
    </main>
  )
}

function RenderSwatch({ render }: { render: RenderResult }) {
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

function RenderHero({ render }: { render: RenderResult }) {
  const [a, b, c] = render.preview.palette
  return (
    <section className="panel render-hero">
      <div
        className="render-visual"
        style={{
          background: `
            linear-gradient(180deg, rgba(26,28,25,.15), rgba(26,28,25,.55)),
            radial-gradient(circle at 70% 30%, ${a}cc, transparent 40%),
            linear-gradient(135deg, ${b}, ${c})
          `,
        }}
      >
        <div>
          <h3>{render.title}</h3>
          <p className="render-meta">
            {render.status === 'ready'
              ? `${render.preview.mood} · ${render.prompt}`
              : '生成中…'}
          </p>
          {render.preview.furnishings.length > 0 && (
            <div className="furnish">
              {render.preview.furnishings.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="render-actions">
        <button className="btn btn-ghost grow" disabled>
          <Download size={16} /> 导出（演示）
        </button>
        <button className="btn btn-primary grow" onClick={() => window.print()}>
          分享预览
        </button>
      </div>
    </section>
  )
}
