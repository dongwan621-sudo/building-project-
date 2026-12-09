import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Star } from 'lucide-react'
import { CATEGORY_LABEL, getMerchant } from '../data/merchants'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { buildMaterialList, formatMoney, merchantQuoteSummary } from '../lib/bom'

export function MerchantPage() {
  const { renderId, merchantId } = useParams()
  const [params] = useSearchParams()
  const highlightSku = params.get('sku')
  const navigate = useNavigate()
  const { project } = useProject()
  const { locale } = useLocale()

  const render =
    project.renders.find((r) => r.id === renderId) ??
    project.renders.find((r) => r.status === 'ready')

  const list = useMemo(
    () => (render ? buildMaterialList(render, project.floorPlan) : null),
    [render, project.floorPlan],
  )

  const merchant = merchantId ? getMerchant(merchantId) : undefined
  const quote =
    merchant && list ? merchantQuoteSummary(merchant.id, list) : null

  if (!merchant || !list || !quote || !render) {
    return (
      <main className="page">
        <button className="back-link" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> 返回
        </button>
        <p className="lead">未找到商家信息</p>
        <style>{`.back-link{display:inline-flex;align-items:center;gap:6px;margin-bottom:12px;color:var(--ink-soft)}`}</style>
      </main>
    )
  }

  return (
    <main className="page merchant-page">
      <button
        className="back-link"
        onClick={() => navigate(`/materials/${render.id}`)}
      >
        <ArrowLeft size={16} /> 返回产品区
      </button>

      <header className="panel merchant-hero">
        <p className="brand muted" style={{ margin: 0 }}>
          宅境 · 对接商家
        </p>
        <h1 className="h2" style={{ marginTop: 6 }}>
          {merchant.name}
        </h1>
        <p className="lead">{merchant.tagline}</p>
        <div className="meta-row">
          <span>
            <MapPin size={14} /> {merchant.city}
          </span>
          <span>
            <Star size={14} /> {merchant.rating}
          </span>
          <span>从业 {merchant.years} 年</span>
        </div>
      </header>

      <section className="panel block buy-block">
        <div className="row space-between">
          <strong>相关产品报价</strong>
          <span className="quote-total">{formatMoney(quote.amount, locale)}</span>
        </div>
        <p className="muted" style={{ margin: '6px 0 12px' }}>
          「{list.roomName} · {list.styleLabel}」· {merchant.quoteNote}
        </p>
        <div className="quote-lines">
          {quote.lines.map((line) => (
            <div
              key={line.id}
              className={`q-line ${highlightSku === line.sku.id ? 'on' : ''}`}
            >
              <div className="grow">
                <strong>{line.sku.name}</strong>
                <p className="muted" style={{ margin: '2px 0 0' }}>
                  {CATEGORY_LABEL[line.sku.category]} · {line.qty}
                  {line.sku.unit} × {formatMoney(line.sku.unitPrice, locale)}
                </p>
              </div>
              <span>{formatMoney(line.amount, locale)}</span>
            </div>
          ))}
        </div>
        <button
          className="btn btn-accent btn-block"
          style={{ marginTop: 12 }}
          onClick={() =>
            addMessageLikeInquiry(merchant.name, formatMoney(quote.amount, locale))
          }
        >
          按本单报价发起购买询价
        </button>
        <a className="btn btn-primary btn-block" style={{ marginTop: 8 }} href={`tel:${merchant.contact}`}>
          <Phone size={16} /> 电话联系商家购买
        </a>
      </section>

      <section className="panel block">
        <strong>商家背景</strong>
        <p className="intro">{merchant.background}</p>
        <p className="intro" style={{ marginTop: 0 }}>{merchant.intro}</p>
        <div className="tags">
          {merchant.specialties.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
        <a className="phone" href={`tel:${merchant.contact}`}>
          <Phone size={16} /> {merchant.contact}
        </a>
      </section>

      <section className="panel block">
        <strong>过往产品 / 施工项目案例</strong>
        <p className="muted" style={{ margin: '6px 0 12px', fontSize: '.82rem' }}>
          可对照他们做过的空间与材料落地情况，再决定是否询价购买。
        </p>
        <div className="case-list">
          {merchant.cases.map((c) => (
            <article key={c.id} className="case-card">
              <div className="case-cover" style={{ background: c.coverColor }} />
              <div className="case-body">
                <strong>{c.title}</strong>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '.78rem' }}>
                  {c.year} · {c.city}
                </p>
                <p className="case-sum">{c.summary}</p>
                <div className="tags">
                  {c.tags.map((t) => (
                    <span key={t} className="chip sm">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <style>{`
        .back-link {
          display: inline-flex; align-items: center; gap: 6px;
          margin-bottom: 10px; color: var(--ink-soft); font-size: .9rem;
        }
        .merchant-hero { padding: 16px; margin-bottom: 12px; }
        .meta-row {
          display: flex; flex-wrap: wrap; gap: 12px;
          margin-top: 12px; font-size: .85rem; color: var(--ink-soft);
        }
        .meta-row span {
          display: inline-flex; align-items: center; gap: 4px;
        }
        .block { padding: 14px; margin-bottom: 12px; }
        .intro {
          margin: 8px 0 10px;
          color: var(--ink-soft);
          line-height: 1.55;
          font-size: .92rem;
        }
        .tags { display: flex; flex-wrap: wrap; gap: 6px; }
        .chip.sm { font-size: .7rem; padding: 4px 8px; }
        .quote-total {
          font-family: var(--font-display);
          font-size: 1.2rem;
          color: var(--accent);
        }
        .quote-lines { display: grid; gap: 8px; }
        .q-line {
          display: flex; gap: 10px; align-items: flex-start;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.45);
        }
        .q-line.on {
          border-color: var(--accent);
          background: var(--accent-soft);
        }
        .phone {
          margin-top: 10px;
          display: inline-flex; align-items: center; gap: 8px;
          font-weight: 600;
        }
        .case-list { display: grid; gap: 10px; }
        .case-card {
          display: grid;
          grid-template-columns: 72px 1fr;
          gap: 10px;
          padding: 10px;
          border-radius: 14px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.55);
        }
        .case-cover {
          border-radius: 10px;
          min-height: 72px;
        }
        .case-body strong { font-size: .9rem; }
        .case-sum {
          margin: 6px 0 8px;
          font-size: .8rem;
          color: var(--ink-soft);
          line-height: 1.45;
        }
      `}</style>
    </main>
  )
}

function addMessageLikeInquiry(name: string, amount: string) {
  window.alert(`已记录向「${name}」的询价意向（演示），本单约 ${amount}。`)
}
