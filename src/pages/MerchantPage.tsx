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
        <ArrowLeft size={16} /> 返回用料表
      </button>

      <header className="panel merchant-hero">
        <p className="brand muted" style={{ margin: 0 }}>
          宅境 · 对接商家
        </p>
        <h1 className="h2" style={{ marginTop: 6 }}>
          {merchant.name}
        </h1>
        <p className="lead">{merchant.tagline}</p>
        <p className="muted" style={{ margin: '8px 0 0', fontSize: '.85rem' }}>
          来自你喜欢的「{list.roomName} · {list.styleLabel}」效果相关产品，可查看报价并购买。
        </p>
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

      <section className="panel block">
        <strong>商家介绍</strong>
        <p className="intro">{merchant.intro}</p>
        <div className="tags">
          {merchant.specialties.map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </section>

      <section className="panel block">
        <div className="row space-between">
          <strong>本单报价</strong>
          <span className="quote-total">{formatMoney(quote.amount, locale)}</span>
        </div>
        <p className="muted" style={{ margin: '6px 0 12px' }}>
          针对「{list.roomName} · {list.styleLabel}」用料 · {merchant.quoteNote}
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
                <p className="muted" style={{ margin: '2px 0 0', fontSize: '.72rem' }}>
                  {line.note}
                </p>
              </div>
              <span>{formatMoney(line.amount, locale)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel block">
        <strong>联系商家</strong>
        <a className="phone" href={`tel:${merchant.contact}`}>
          <Phone size={16} /> {merchant.contact}
        </a>
        <p className="muted" style={{ margin: '8px 0 0' }}>
          演示数据：可对接真实商家入驻与在线询价。
        </p>
      </section>

      <button
        className="btn btn-accent btn-block"
        style={{ marginTop: 14 }}
        onClick={() =>
          addMessageLikeInquiry(merchant.name, formatMoney(quote.amount, locale))
        }
      >
        按本单报价发起购买询价（演示）
      </button>
      <a className="btn btn-primary btn-block" style={{ marginTop: 8 }} href={`tel:${merchant.contact}`}>
        <Phone size={16} /> 电话联系商家购买
      </a>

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
      `}</style>
    </main>
  )
}

function addMessageLikeInquiry(name: string, amount: string) {
  window.alert(`已记录向「${name}」的询价意向（演示），本单约 ${amount}。`)
}
