import { useDeferredValue, useMemo, useState } from 'react'
import data from './data/properties.json'
import type { LayoutKey, Property, PropertyData } from './types'
import { formatPrice, formatPriceFull, formatPsf, formatSqft } from './utils/format'
import './App.css'

const catalog = data as PropertyData

const LAYOUTS: { key: LayoutKey; short: string }[] = [
  { key: 'studio', short: 'Studio' },
  { key: '1br', short: '一房' },
  { key: '2br', short: '兩房' },
  { key: '3br', short: '三房' },
  { key: '4br+', short: '四房+' },
  { key: 'house', short: '獨立屋' },
]

type SortMode = 'price-asc' | 'price-desc' | 'psf-asc'

function App() {
  const [layout, setLayout] = useState<LayoutKey>('studio')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>('price-asc')
  const deferredQuery = useDeferredValue(query)

  const threshold = catalog.thresholds[layout]

  const layoutRows = useMemo(
    () => catalog.properties.filter((p) => p.layout === layout) as Property[],
    [layout],
  )

  const listings = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    let rows = layoutRows
    if (q) {
      rows = rows.filter((p) =>
        [p.name, p.area, p.developer, p.note].join(' ').toLowerCase().includes(q),
      )
    }
    rows = [...rows].sort((a, b) => {
      const ap = a.price ?? Number.POSITIVE_INFINITY
      const bp = b.price ?? Number.POSITIVE_INFINITY
      if (sort === 'price-asc') return ap - bp
      if (sort === 'price-desc') return bp - ap
      const as = a.psf ?? Number.POSITIVE_INFINITY
      const bs = b.psf ?? Number.POSITIVE_INFINITY
      return as - bs
    })
    return rows
  }, [layoutRows, deferredQuery, sort])

  const filteredLowest = useMemo(() => {
    return listings.find((p) => p.price != null) ?? null
  }, [listings])

  const isFiltering = deferredQuery.trim().length > 0

  const shareHints = LAYOUTS.slice(0, 4).map((item) => {
    const t = catalog.thresholds[item.key]
    return {
      key: item.key,
      label: item.short,
      price: t.price,
    }
  })

  return (
    <div className="page">
      <header className="hero">
        <div className="hero__media" aria-hidden="true">
          <img src="/hero-harbour.jpg" alt="" />
          <div className="hero__veil" />
        </div>
        <div className="hero__content">
          <p className="hero__brand">一手門檻</p>
          <h1 className="hero__title">香港一手入市門檻</h1>
          <p className="hero__lead">
            按間格速覽最低入場價，資料更新至 {catalog.updatedAt.replace(/-/g, '/')}，適合朋友圈分享。
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#listings">
              立即睇盤
            </a>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                const el = document.getElementById('thresholds')
                el?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              門檻一覽
            </button>
          </div>
        </div>
      </header>

      <section className="thresholds" id="thresholds" aria-label="各間格入市門檻">
        <div className="section-head">
          <h2>入市門檻速覽</h2>
          <p>截圖這一屏，朋友圈一眼看懂起步價。</p>
        </div>
        <div className="threshold-grid">
          {shareHints.map((item, index) => (
            <button
              key={item.key}
              type="button"
              className={`threshold-card ${layout === item.key ? 'is-active' : ''}`}
              style={{ animationDelay: `${0.08 * index}s` }}
              onClick={() => {
                setLayout(item.key)
                document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <span className="threshold-card__label">{item.label}</span>
              <strong className="threshold-card__price">
                {item.price == null ? '招標' : `$${formatPrice(item.price)}`}
              </strong>
              <span className="threshold-card__hint">起</span>
            </button>
          ))}
        </div>
      </section>

      <section className="listings" id="listings">
        <div className="section-head">
          <h2>樓盤清單</h2>
          <p>
            {isFiltering ? (
              <>
                {threshold.label} 搜尋「{deferredQuery.trim()}」找到 {listings.length} 個
                {filteredLowest && (
                  <>
                    ，最低約{' '}
                    <em>
                      {formatPrice(filteredLowest.price)}（{filteredLowest.name}）
                    </em>
                  </>
                )}
              </>
            ) : (
              <>
                {threshold.label} 共 {threshold.count} 個單位紀錄
                {threshold.price != null && (
                  <>
                    ，最低入場約{' '}
                    <em>
                      {formatPrice(threshold.price)}（{threshold.name}）
                    </em>
                  </>
                )}
              </>
            )}
          </p>
        </div>

        <div className="toolbar">
          <div className="chips-wrap">
            <div className="chips" role="tablist" aria-label="間格篩選">
              {LAYOUTS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={layout === item.key}
                  className={`chip ${layout === item.key ? 'is-active' : ''}`}
                  onClick={() => setLayout(item.key)}
                >
                  {item.short}
                </button>
              ))}
            </div>
          </div>

          <div className="filters">
            <label className="search">
              <span className="sr-only">搜尋樓盤</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋樓盤 / 區域 / 發展商"
                inputMode="search"
              />
            </label>
            <label className="sort">
              <span className="sr-only">排序</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
                <option value="price-asc">價錢由低至高</option>
                <option value="price-desc">價錢由高至低</option>
                <option value="psf-asc">呎價由低至高</option>
              </select>
            </label>
          </div>
        </div>

        <div className="spotlight" key={`${layout}-${isFiltering ? deferredQuery : 'all'}`}>
          <div>
            <p className="spotlight__kicker">
              {isFiltering ? `${threshold.label} 篩選最低價` : `${threshold.label} 入場門檻`}
            </p>
            <p className="spotlight__price">
              {isFiltering
                ? filteredLowest
                  ? `$${formatPrice(filteredLowest.price)}`
                  : '暫無報價'
                : threshold.price == null
                  ? '招標 / 待定'
                  : `$${formatPrice(threshold.price)}`}
            </p>
          </div>
          <div className="spotlight__meta">
            {isFiltering && filteredLowest ? (
              <>
                <span>{filteredLowest.name}</span>
                <span>{filteredLowest.area}</span>
                <span>{formatSqft(filteredLowest.sqft)}</span>
              </>
            ) : (
              <>
                <span>{threshold.name}</span>
                <span>{threshold.area}</span>
                <span>{formatSqft(threshold.sqft)}</span>
              </>
            )}
          </div>
        </div>

        <ul className="property-list">
          {listings.map((item, index) => (
            <li
              key={`${item.name}-${item.layout}-${item.sqft}-${item.price ?? item.priceLabel}-${index}`}
              className="property"
              style={{ animationDelay: `${Math.min(index, 12) * 0.03}s` }}
            >
              <div className="property__top">
                <h3>{item.name}</h3>
                <p className="property__price">
                  {item.price == null
                    ? item.priceLabel || '招標'
                    : formatPriceFull(item.price)}
                </p>
              </div>
              <div className="property__mid">
                <span>{item.area}</span>
                {item.developer ? <span className="property__dev">{item.developer}</span> : null}
              </div>
              <div className="property__bottom">
                <span>{formatSqft(item.sqft)}</span>
                <span>呎價 {formatPsf(item.psf)}</span>
                <span>{item.keyDate || '日期待定'}</span>
              </div>
              {item.note ? <p className="property__note">{item.note}</p> : null}
            </li>
          ))}
        </ul>

        {listings.length === 0 && (
          <p className="empty">沒有符合條件的樓盤，試試換個關鍵字。</p>
        )}
      </section>

      <footer className="footer">
        <p className="footer__brand">一手門檻</p>
        <p>
          資料來源：一手門檻（按間格）· {catalog.updatedAt}。價錢為公開資料整理，實際以發展商公佈為準。
        </p>
      </footer>
    </div>
  )
}

export default App
