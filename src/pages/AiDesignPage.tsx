import { LanguagePicker } from '../components/LanguagePicker'
import { RecommendedTools } from '../components/RecommendedTools'
import { useLocale } from '../i18n/LocaleContext'

export function AiDesignPage() {
  const { t } = useLocale()

  return (
    <main className="page ai-design-page">
      <header className="ai-head">
        <h1 className="ai-title">AI设计</h1>
        <LanguagePicker mode="compact" />
      </header>
      <p className="lead ai-lead">
        {t('ai.lead')}
      </p>
      <RecommendedTools />
      <style>{`
        .ai-design-page {
          padding-top: max(12px, env(safe-area-inset-top));
          padding-bottom: 28px;
        }
        .ai-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 6px;
        }
        .ai-title {
          margin: 0;
          flex: 1;
          text-align: center;
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: .04em;
        }
        .ai-lead {
          text-align: center;
          margin: 0 0 18px;
          font-size: .9rem;
        }
      `}</style>
    </main>
  )
}
