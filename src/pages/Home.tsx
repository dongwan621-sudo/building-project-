import { useNavigate } from 'react-router-dom'
import { ArrowRight, ScanLine, Sparkles, Wand2 } from 'lucide-react'
import { LanguagePicker } from '../components/LanguagePicker'
import { RecommendedTools } from '../components/RecommendedTools'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'

export function Home() {
  const navigate = useNavigate()
  const { project, setStep } = useProject()
  const { t } = useLocale()

  return (
    <main className="page home-page">
      <header className="home-hero">
        <div className="home-top">
          <p className="brand home-brand">{t('brand')}</p>
          <LanguagePicker mode="compact" />
        </div>
        <h1 className="h1">{t('home.headline')}</h1>
        <p className="lead">{t('home.lead')}</p>
        <div className="home-cta stack">
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              setStep('scan')
              navigate('/scan')
            }}
          >
            <ScanLine size={18} />
            {t('home.ctaScan')}
            <ArrowRight size={18} />
          </button>
          <button
            className="btn btn-accent btn-block"
            onClick={() => navigate('/ai')}
          >
            <Wand2 size={18} />
            {t('home.ctaAi')}
          </button>
          {project.scanComplete && (
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate('/studio')}
            >
              {t('home.ctaStudio')}
            </button>
          )}
        </div>
      </header>

      <section className="home-tools">
        <RecommendedTools />
      </section>

      <section className="home-flow panel">
        <div className="row space-between" style={{ marginBottom: 14 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            {t('home.flowTitle')}
          </h2>
          <span className="chip">
            <Sparkles size={14} /> {t('home.flowChip')}
          </span>
        </div>
        <ol className="flow-list">
          <li>
            <strong>{t('home.flow1')}</strong>
            <span>{t('home.flow1d')}</span>
          </li>
          <li>
            <strong>{t('home.flow2')}</strong>
            <span>{t('home.flow2d')}</span>
          </li>
          <li>
            <strong>{t('home.flow3')}</strong>
            <span>{t('home.flow3d')}</span>
          </li>
          <li>
            <strong>{t('home.flow4')}</strong>
            <span>{t('home.flow4d')}</span>
          </li>
          <li>
            <strong>{t('home.flow5')}</strong>
            <span>{t('home.flow5d')}</span>
          </li>
        </ol>
        <p className="muted home-note">{t('home.partsNote')}</p>
      </section>

      <style>{`
        .home-page {
          display: flex;
          flex-direction: column;
          gap: 24px;
          justify-content: flex-start;
          padding-top: max(20px, env(safe-area-inset-top));
          padding-bottom: 28px;
        }
        .home-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
        }
        .home-hero { animation: rise-in .55s ease both; }
        .home-brand {
          font-size: 2.75rem;
          line-height: 1;
          margin: 0;
          background: linear-gradient(120deg, #1a1c19 20%, #2f6b5a 55%, #c4783a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: float-y 5s ease-in-out infinite;
        }
        .home-cta { margin-top: 22px; }
        .home-tools {
          animation: rise-in .65s ease .05s both;
        }
        .home-flow {
          padding: 18px 16px;
          animation: rise-in .7s ease .08s both;
        }
        .flow-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 16px;
        }
        .flow-list li {
          display: grid;
          gap: 4px;
          padding-left: 14px;
          border-left: 3px solid var(--accent);
        }
        .flow-list strong {
          font-size: 1rem;
          line-height: 1.35;
          font-weight: 600;
        }
        .flow-list span {
          color: var(--ink-soft);
          font-size: 0.9375rem;
          line-height: 1.55;
        }
        .home-note {
          margin: 16px 0 0;
          font-size: 0.875rem;
          line-height: 1.5;
        }
      `}</style>
    </main>
  )
}
