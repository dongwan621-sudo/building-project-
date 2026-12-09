import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Store } from 'lucide-react'
import { FlowContinuity } from '../components/FlowContinuity'
import { CATEGORY_LABEL, getMerchant } from '../data/merchants'
import { useProject } from '../context/ProjectContext'
import { buildMaterialList, formatMoney } from '../lib/bom'

export function MaterialsPage() {
  const { renderId } = useParams()
  const navigate = useNavigate()
  const { project } = useProject()

  const render =
    project.renders.find((r) => r.id === renderId) ??
    project.renders.find((r) => r.id === project.activeRenderId) ??
    project.renders.find((r) => r.status === 'ready')

  const list = useMemo(
    () => (render ? buildMaterialList(render, project.floorPlan) : null),
    [render, project.floorPlan],
  )

  if (!render || !list) {
    return (
      <main className="page">
        <button className="back-link" onClick={() => navigate('/renders')}>
          <ArrowLeft size={16} /> 返回效果图
        </button>
        <p className="lead">还没有可生成用料表的效果图，请先完成深度出图。</p>
        <button className="btn btn-primary" onClick={() => navigate('/studio')}>
          去工作室
        </button>
        <style>{`.back-link{display:inline-flex;align-items:center;gap:6px;margin-bottom:12px;color:var(--ink-soft);font-size:.9rem}`}</style>
      </main>
    )
  }

  const merchants = [
    ...new Set(list.lines.map((l) => l.sku.merchantId)),
  ]

  return (
    <main className="page materials-page">
      <button className="back-link" onClick={() => navigate('/renders')}>
        <ArrowLeft size={16} /> 返回效果图
      </button>
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 选料区
      </p>
      <h1 className="h2">独立用料表</h1>
      <p className="lead">
        接着上一步最终效果「{list.roomName} · {list.styleLabel}」自动生成；点击材料查看商家报价与介绍。
      </p>

      {render.imageUrl && (
        <FlowContinuity
          partLabel="第二部分 · 选料"
          title="用料依据：上一步最终效果"
          baselineLabel="配料基线效果图"
          baselineImage={render.imageUrl}
        />
      )}

      <section className="panel summary">
        <div className="row space-between">
          <strong>预估合计</strong>
          <span className="total">{formatMoney(list.totalAmount)}</span>
        </div>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          共 {list.lines.length} 项 · {merchants.length} 家商家（演示报价）
        </p>
      </section>

      <section className="stack" style={{ marginTop: 12 }}>
        {list.lines.map((line) => {
          const merchant = getMerchant(line.sku.merchantId)
          return (
            <Link
              key={line.id}
              className="panel mat-row"
              to={`/materials/${render.id}/merchant/${line.sku.merchantId}?sku=${line.sku.id}`}
            >
              <span
                className="mat-swatch"
                style={{ background: line.sku.coverColor }}
              />
              <div className="grow">
                <div className="row space-between" style={{ gap: 8 }}>
                  <strong>{line.sku.name}</strong>
                  <span>{formatMoney(line.amount)}</span>
                </div>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  {CATEGORY_LABEL[line.sku.category]} · {line.qty}
                  {line.sku.unit} · {line.sku.spec}
                </p>
                <p className="merchant-line">
                  <Store size={12} /> {merchant?.name ?? '商家'}
                </p>
              </div>
              <ChevronRight size={18} className="chev" />
            </Link>
          )
        })}
      </section>

      <section className="panel" style={{ marginTop: 14, padding: 14 }}>
        <strong>相关商家</strong>
        <div className="merchant-chips">
          {merchants.map((id) => {
            const m = getMerchant(id)
            if (!m) return null
            return (
              <Link
                key={id}
                className="m-chip"
                to={`/materials/${render.id}/merchant/${id}`}
              >
                {m.name}
              </Link>
            )
          })}
        </div>
      </section>

      <style>{`
        .back-link {
          display: inline-flex; align-items: center; gap: 6px;
          margin-bottom: 10px; color: var(--ink-soft); font-size: .9rem;
        }
        .mat-hero {
          margin: 14px 0; overflow: hidden; padding: 0;
        }
        .mat-hero img {
          width: 100%; height: 160px; object-fit: cover; display: block;
        }
        .mat-hero figcaption {
          padding: 8px 12px; font-size: .78rem; color: var(--ink-soft);
        }
        .summary { padding: 14px; }
        .total {
          font-family: var(--font-display);
          font-size: 1.25rem;
          color: var(--accent);
        }
        .mat-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          text-align: left;
        }
        .mat-swatch {
          width: 48px; height: 48px; border-radius: 10px; flex-shrink: 0;
          border: 1px solid var(--line);
        }
        .merchant-line {
          margin: 6px 0 0;
          display: inline-flex; align-items: center; gap: 4px;
          font-size: .75rem; color: var(--accent);
        }
        .chev { color: var(--stone); flex-shrink: 0; }
        .merchant-chips {
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;
        }
        .m-chip {
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.5);
          font-size: .82rem;
        }
      `}</style>
    </main>
  )
}
