import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, Store } from 'lucide-react'
import { FlowContinuity } from '../components/FlowContinuity'
import { StepRail } from '../components/StepRail'
import { CATEGORY_LABEL, getMerchant } from '../data/merchants'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { buildMaterialList, formatMoney } from '../lib/bom'

export function MaterialsPage() {
  const { renderId } = useParams()
  const navigate = useNavigate()
  const { project } = useProject()
  const { t, locale } = useLocale()

  const render =
    project.renders.find((r) => r.id === renderId) ??
    project.renders.find((r) => r.id === project.activeRenderId) ??
    project.renders.find((r) => r.status === 'ready')

  const list = useMemo(
    () => (render ? buildMaterialList(render, project.floorPlan) : null),
    [render, project.floorPlan],
  )

  const room = project.floorPlan?.rooms.find((r) => r.id === render?.roomId)

  if (!render || !list) {
    return (
      <main className="page">
        <StepRail step="renders" phase="part3" />
        <button className="back-link" onClick={() => navigate('/renders')}>
          <ArrowLeft size={16} /> {t('materials.back')}
        </button>
        <p className="lead">{t('materials.empty')}</p>
        <button className="btn btn-primary" onClick={() => navigate('/studio')}>
          {t('materials.goStudio')}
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
      <StepRail step="renders" phase="part3" />
      <button className="back-link" onClick={() => navigate('/renders')}>
        <ArrowLeft size={16} /> {t('materials.back')}
      </button>
      <p className="brand muted" style={{ marginBottom: 6 }}>
        {t('materials.brand')}
      </p>
      <h1 className="h2">{t('materials.title')}</h1>
      <p className="lead">
        {t('materials.lead')}
        {room
          ? ` · ${room.name} ${room.areaSqm.toFixed(1)}㎡ / ${project.floorPlan?.ceilingHeightM ?? 2.8}m`
          : ''}
      </p>

      {render.imageUrl && (
        <FlowContinuity
          partLabel={t('materials.continuityPart')}
          title={t('materials.continuityTitle')}
          baselineLabel={t('materials.continuityBaseline')}
          baselineImage={render.imageUrl}
          nextHint={t('materials.autoNote')}
        />
      )}

      <section className="panel summary">
        <div className="row space-between">
          <strong>{t('materials.total')}</strong>
          <span className="total">{formatMoney(list.totalAmount, locale)}</span>
        </div>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          {list.lines.length} {t('materials.items')} · {merchants.length}{' '}
          {t('materials.merchants')}
        </p>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '.8rem' }}>
          {t('materials.autoNote')} · {list.roomName} · {list.styleLabel}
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
                  <span>{formatMoney(line.amount, locale)}</span>
                </div>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  {CATEGORY_LABEL[line.sku.category]} · {line.qty}
                  {line.sku.unit} · {line.sku.spec}
                </p>
                <p className="merchant-line">
                  <Store size={12} /> {merchant?.name ?? '—'}
                </p>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '.72rem' }}>
                  {line.note}
                </p>
              </div>
              <ChevronRight size={18} className="chev" />
            </Link>
          )
        })}
      </section>

      <section className="panel" style={{ marginTop: 14, padding: 14 }}>
        <strong>{t('materials.related')}</strong>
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
