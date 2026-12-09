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
            padding: 8px 12px;
            border-radius: 999px;
            border: 1px solid var(--line-strong);
            background: rgba(255,255,255,.6);
            font-size: 0.8125rem;
            color: var(--ink-soft);
            font-weight: 500;
          }
          .lang-select {
            border: none; background: transparent;
            max-width: 9.5rem; padding: 0;
            outline: none;
            font-size: 0.8125rem;
          }
        `}</style>
      </div>
    )
  }

  return (
    <section className="panel lang-gate" aria-labelledby="lang-pick-label">
      <p id="lang-pick-label" className="lang-pick-label">
        <Languages size={16} />
        {t('lang.change')}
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
      <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={confirm}>
        {t('lang.continue')}
      </button>
      <style>{`
        .lang-gate { padding: 18px 16px; }
        .lang-pick-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 12px;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--ink-soft);
        }
        .lang-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .lang-card {
          position: relative;
          text-align: left;
          min-height: 76px;
          padding: 14px 12px 12px;
          border-radius: 16px;
          border: 1px solid var(--line);
          background: rgba(255,255,255,.55);
          display: grid;
          gap: 3px;
        }
        .lang-card.on {
          border-color: var(--accent);
          background: var(--accent-soft);
          outline: 2px solid var(--accent);
        }
        .lang-flag {
          font-size: 0.75rem; font-weight: 600;
          letter-spacing: .04em; color: var(--stone);
        }
        .lang-native { font-weight: 600; font-size: 1rem; line-height: 1.3; }
        .lang-en { font-size: 0.8125rem; color: var(--ink-soft); line-height: 1.3; }
        .lang-check {
          position: absolute; top: 12px; right: 12px; color: var(--accent);
        }
      `}</style>
    </section>
  )
}
