import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, ChevronRight, Phone, Store } from 'lucide-react'
import { FlowContinuity } from '../components/FlowContinuity'
import { StepRail } from '../components/StepRail'
import { CATEGORY_LABEL, getMerchant } from '../data/merchants'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { buildMaterialList, formatMoney } from '../lib/bom'

export function MaterialsPage() {
  const { renderId } = useParams()
  const [search] = useSearchParams()
  const focusCategory = search.get('focus')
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

  const [selected, setSelected] = useState<string[]>([])

  useEffect(() => {
    if (!list) {
      setSelected([])
      return
    }
    if (focusCategory) {
      const focused = list.lines
        .filter((l) => l.sku.category === focusCategory)
        .map((l) => l.id)
      setSelected(focused.length ? focused : list.lines.map((l) => l.id))
      return
    }
    setSelected(list.lines.map((l) => l.id))
  }, [list, focusCategory])

  const orderedLines = useMemo(() => {
    if (!list) return []
    if (!focusCategory) return list.lines
    return [...list.lines].sort((a, b) => {
      const ah = a.sku.category === focusCategory ? 0 : 1
      const bh = b.sku.category === focusCategory ? 0 : 1
      return ah - bh
    })
  }, [list, focusCategory])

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

  const selectedLines = list.lines.filter((l) => selected.includes(l.id))
  const selectedTotal = selectedLines.reduce((s, l) => s + l.amount, 0)
  const selectedMerchants = [
    ...new Set(selectedLines.map((l) => l.sku.merchantId)),
  ]

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  function selectAll() {
    setSelected(list!.lines.map((l) => l.id))
  }

  function clearAll() {
    setSelected([])
  }

  return (
    <main className="page materials-page">
      <StepRail step="renders" phase="part3" />
      <button className="back-link" onClick={() => navigate('/renders')}>
        <ArrowLeft size={16} /> {t('materials.back')}
      </button>
      <p className="brand muted" style={{ marginBottom: 6 }}>
        {t('materials.brand')}
      </p>
      <h1 className="h2">产品区 · 找材料与商家</h1>
      <p className="lead">
        {focusCategory === 'sofa'
          ? '已优先列出效果图中的沙发等软装产品；点材料或商家可查看背景与过往施工案例，再询价购买。'
          : focusCategory === 'curtain'
            ? '已优先列出地毯/织物相关产品；点材料或商家可查看背景与过往施工案例。'
            : '根据最终效果匹配相关材料。勾选后连接商家，可查看商家背景与过往项目案例。'}
        {room
          ? ` · ${room.name} ${room.areaSqm.toFixed(1)}㎡ / ${project.floorPlan?.ceilingHeightM ?? 2.8}m`
          : ''}
      </p>

      {render.imageUrl && (
        <FlowContinuity
          partLabel={t('materials.continuityPart')}
          title="用料依据：你喜欢的最终效果"
          baselineLabel={t('materials.continuityBaseline')}
          baselineImage={render.imageUrl}
          nextHint={t('materials.autoNote')}
        />
      )}

      <section className="panel summary">
        <div className="row space-between">
          <strong>已选合计</strong>
          <span className="total">{formatMoney(selectedTotal, locale)}</span>
        </div>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          已选 {selectedLines.length}/{list.lines.length} {t('materials.items')} ·{' '}
          {selectedMerchants.length} {t('materials.merchants')}
        </p>
        <p className="muted" style={{ margin: '4px 0 0', fontSize: '.8rem' }}>
          {t('materials.autoNote')} · {list.roomName} · {list.styleLabel}
        </p>
        <div className="select-actions">
          <button type="button" className="linkish" onClick={selectAll}>
            全选
          </button>
          <button type="button" className="linkish" onClick={clearAll}>
            清空
          </button>
        </div>
      </section>

      <section className="stack" style={{ marginTop: 12 }}>
        <p className="section-label">
          {focusCategory === 'sofa'
            ? '相关产品 · 沙发优先'
            : focusCategory === 'curtain'
              ? '相关产品 · 地毯 / 织物优先'
              : '相关产品 / 用料（可多选）'}
        </p>
        {orderedLines.map((line) => {
          const merchant = getMerchant(line.sku.merchantId)
          const on = selected.includes(line.id)
          const focusOn = focusCategory === line.sku.category
          return (
            <div
              key={line.id}
              className={`panel mat-row ${on ? 'on' : ''} ${focusOn ? 'focus' : ''}`}
            >
              <button
                type="button"
                className={`check ${on ? 'on' : ''}`}
                aria-pressed={on}
                aria-label={on ? '取消选择' : '选择用料'}
                onClick={() => toggle(line.id)}
              >
                {on && <Check size={14} />}
              </button>
              <span
                className="mat-swatch"
                style={{ background: line.sku.coverColor }}
              />
              <button
                type="button"
                className="mat-main grow"
                onClick={() =>
                  navigate(
                    `/materials/${render.id}/merchant/${line.sku.merchantId}?sku=${line.sku.id}`,
                  )
                }
              >
                <div className="row space-between" style={{ gap: 8 }}>
                  <strong>{line.sku.name}</strong>
                  <span>{formatMoney(line.amount, locale)}</span>
                </div>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  {CATEGORY_LABEL[line.sku.category]} · {line.qty}
                  {line.sku.unit} · {line.sku.spec}
                </p>
                <p className="merchant-line">
                  <Store size={12} /> {merchant?.name ?? '—'} · 点进对接商家
                </p>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '.72rem' }}>
                  {line.note}
                </p>
              </button>
              <ChevronRight size={18} className="chev" />
            </div>
          )
        })}
      </section>

      <section className="panel" style={{ marginTop: 14, padding: 14 }}>
        <strong>{t('materials.related')}（已选用料）</strong>
        {selectedMerchants.length === 0 ? (
          <p className="muted" style={{ margin: '10px 0 0' }}>
            请先勾选需要的产品用料，再连接商家。
          </p>
        ) : (
          <div className="merchant-chips">
            {selectedMerchants.map((id) => {
              const m = getMerchant(id)
              if (!m) return null
              const count = selectedLines.filter((l) => l.sku.merchantId === id).length
              return (
                <Link
                  key={id}
                  className="m-chip"
                  to={`/materials/${render.id}/merchant/${id}`}
                >
                  <Store size={14} />
                  {m.name}
                  <em>{count} 项</em>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <div className="stack sticky-cta">
        <button
          className="btn btn-accent btn-block"
          disabled={selectedMerchants.length === 0}
          onClick={() => {
            if (selectedMerchants[0]) {
              navigate(`/materials/${render.id}/merchant/${selectedMerchants[0]}`)
            }
          }}
        >
          <Phone size={16} />
          找商家报价并购买（{selectedMerchants.length} 家）
        </button>
        <button
          className="btn btn-ghost btn-block"
          onClick={() => navigate('/renders')}
        >
          返回效果图 · 也可先下载
        </button>
      </div>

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
        .select-actions {
          display: flex; gap: 14px; margin-top: 10px;
        }
        .linkish {
          color: var(--accent);
          font-size: .85rem;
          font-weight: 600;
        }
        .section-label {
          margin: 0 0 2px;
          font-size: .85rem;
          font-weight: 600;
          color: var(--ink-soft);
        }
        .mat-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px;
          text-align: left;
        }
        .mat-row.on {
          border-color: var(--accent);
          background: color-mix(in srgb, var(--accent-soft) 55%, white);
        }
        .mat-row.focus {
          box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 35%, transparent);
        }
        .check {
          width: 26px; height: 26px; border-radius: 8px;
          border: 1.5px solid var(--line-strong);
          display: grid; place-items: center;
          flex-shrink: 0;
          background: rgba(255,255,255,.7);
          color: #fff;
        }
        .check.on {
          background: var(--accent);
          border-color: var(--accent);
        }
        .mat-swatch {
          width: 48px; height: 48px; border-radius: 10px; flex-shrink: 0;
          border: 1px solid var(--line);
        }
        .mat-main {
          text-align: left;
          padding: 0;
        }
        .merchant-line {
          margin: 6px 0 0;
          display: inline-flex; align-items: center; gap: 4px;
          font-size: .75rem; color: var(--accent); font-weight: 600;
        }
        .chev { color: var(--stone); flex-shrink: 0; }
        .merchant-chips {
          display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;
        }
        .m-chip {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 10px 12px;
          border-radius: 999px;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          font-size: .85rem;
          font-weight: 600;
        }
        .m-chip em {
          font-style: normal;
          color: var(--accent);
          font-size: .75rem;
        }
        .sticky-cta {
          margin-top: 16px;
          padding-bottom: 8px;
        }
      `}</style>
    </main>
  )
}
