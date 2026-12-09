import { Languages } from 'lucide-react'
import { LanguagePicker } from '../components/LanguagePicker'
import { useLocale } from '../i18n/LocaleContext'

/** 下载安装后的首屏：必须先选语言，再进入 App */
export function InstallLanguagePage() {
  const { t, locale, locales } = useLocale()
  const current = locales.find((l) => l.id === locale)

  return (
    <main className="page install-page">
      <div className="install-hero">
        <p className="brand install-brand">宅境</p>
        <p className="install-badge">
          <Languages size={15} />
          First launch · 首次启动
        </p>
        <h1 className="h1 install-title">{t('lang.title')}</h1>
        <p className="lead install-lead">{t('lang.subtitle')}</p>
        {current && (
          <p className="install-preview">
            {current.nativeLabel}
            <span>· {current.englishLabel}</span>
          </p>
        )}
      </div>

      <LanguagePicker mode="full" />

      <p className="install-hint muted">
        选择后可在设置中随时更换 · You can change this later anytime
      </p>

      <style>{`
        .install-page {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 18px;
          min-height: 100%;
          padding-top: max(28px, env(safe-area-inset-top));
          padding-bottom: max(28px, env(safe-area-inset-bottom));
        }
        .install-hero {
          animation: rise-in .5s ease both;
        }
        .install-brand {
          margin: 0 0 14px;
          font-size: 2.75rem;
          line-height: 1;
          background: linear-gradient(120deg, #1a1c19 18%, #2f6b5a 55%, #c4783a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .install-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 14px;
          padding: 7px 12px;
          border-radius: 999px;
          background: var(--accent-soft);
          color: var(--accent);
          font-size: 0.8125rem;
          font-weight: 600;
        }
        .install-title {
          font-size: 1.75rem;
          line-height: 1.25;
          margin-bottom: 10px;
        }
        .install-lead {
          font-size: 1rem;
          line-height: 1.65;
          max-width: 34em;
        }
        .install-preview {
          margin: 14px 0 0;
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--ink);
        }
        .install-preview span {
          margin-left: 6px;
          color: var(--stone);
          font-weight: 500;
        }
        .install-hint {
          text-align: center;
          font-size: 0.8125rem;
          line-height: 1.5;
          margin: 0;
        }
      `}</style>
    </main>
  )
}
