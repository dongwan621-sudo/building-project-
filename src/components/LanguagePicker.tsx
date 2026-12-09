import { Check, Languages } from 'lucide-react'
import { useLocale } from '../i18n/LocaleContext'
import type { Locale } from '../i18n/types'

export function LanguagePicker({
  mode = 'full',
  onConfirmed,
}: {
  /** full = first-run gate on home; compact = header switcher */
  mode?: 'full' | 'compact'
  onConfirmed?: () => void
}) {
  const { locale, setLocale, t, locales, confirmLanguage } = useLocale()

  function pick(id: Locale) {
    setLocale(id)
  }

  function confirm() {
    confirmLanguage()
    onConfirmed?.()
  }

  if (mode === 'compact') {
    return (
      <div className="lang-compact" role="group" aria-label={t('lang.change')}>
        <Languages size={14} />
        <select
          className="lang-select"
          value={locale}
          onChange={(e) => pick(e.target.value as Locale)}
        >
          {locales.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nativeLabel}
            </option>
          ))}
        </select>
        <style>{`
          .lang-compact {
            display: inline-flex; align-items: center; gap: 6px;
            padding: 6px 10px;
            border-radius: 999px;
            border: 1px solid var(--line-strong);
            background: rgba(255,255,255,.55);
            font-size: .78rem;
            color: var(--ink-soft);
          }
          .lang-select {
            border: none; background: transparent;
            max-width: 9.5rem; padding: 0;
            outline: none;
          }
        `}</style>
      </div>
    )
  }

  return (
    <section className="panel lang-gate" aria-labelledby="lang-title">
      <div className="row" style={{ gap: 8, marginBottom: 8 }}>
        <Languages size={18} />
        <h2 id="lang-title" className="h2" style={{ margin: 0, fontSize: '1.15rem' }}>
          {t('lang.title')}
        </h2>
      </div>
      <p className="lead" style={{ marginBottom: 12 }}>
        {t('lang.subtitle')}
      </p>
      <div className="lang-grid">
        {locales.map((l) => {
          const on = l.id === locale
          return (
            <button
              key={l.id}
              type="button"
              className={`lang-card ${on ? 'on' : ''}`}
              onClick={() => pick(l.id)}
              aria-pressed={on}
            >
              <span className="lang-flag">{l.flag}</span>
              <span className="lang-native">{l.nativeLabel}</span>
              <span className="lang-en">{l.englishLabel}</span>
              {on && <Check size={16} className="lang-check" />}
            </button>
          )
        })}
      </div>
      <button className="btn btn-primary btn-block" style={{ marginTop: 14 }} onClick={confirm}>
        {t('lang.continue')}
      </button>
      <style>{`
        .lang-gate { padding: 16px; margin-bottom: 16px; }
        .lang-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }
        .lang-card {
          position: relative;
          text-align: left;
          padding: 12px 12px 10px;
          border-radius: 14px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.45);
          display: grid;
          gap: 2px;
        }
        .lang-card.on {
          border-color: var(--accent);
          background: var(--accent-soft);
          outline: 2px solid var(--accent);
        }
        .lang-flag {
          font-size: .68rem; font-weight: 600;
          letter-spacing: .04em; color: var(--stone);
        }
        .lang-native { font-weight: 600; font-size: .95rem; }
        .lang-en { font-size: .72rem; color: var(--ink-soft); }
        .lang-check {
          position: absolute; top: 10px; right: 10px; color: var(--accent);
        }
      `}</style>
    </section>
  )
}
