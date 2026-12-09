import { useNavigate } from 'react-router-dom'
import { ArrowRight, ScanLine, Sparkles } from 'lucide-react'
import { LanguagePicker } from '../components/LanguagePicker'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'

export function Home() {
  const navigate = useNavigate()
  const { project, setStep } = useProject()
  const { t, languageChosen } = useLocale()

  return (
    <main className="page home-page">
      {!languageChosen && <LanguagePicker mode="full" />}

      <header className="home-hero">
        <div className="home-top">
          <p className="brand home-brand">{t('brand')}</p>
          {languageChosen && <LanguagePicker mode="compact" />}
        </div>
        <h1 className="h1">{t('home.headline')}</h1>
        <p className="lead">{t('home.lead')}</p>
        <div className="home-cta stack">
          <button
            className="btn btn-primary btn-block"
            disabled={!languageChosen}
            onClick={() => {
              setStep('scan')
              navigate('/scan')
            }}
          >
            <ScanLine size={18} />
            {t('home.ctaScan')}
            <ArrowRight size={18} />
          </button>
          {project.scanComplete && (
            <button
              className="btn btn-ghost btn-block"
              disabled={!languageChosen}
              onClick={() => navigate('/studio')}
            >
              {t('home.ctaStudio')}
            </button>
          )}
        </div>
      </header>

      <section className="home-flow panel">
        <div className="row space-between" style={{ marginBottom: 12 }}>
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
        <p className="muted" style={{ margin: '14px 0 0', fontSize: '.85rem' }}>
          {t('home.partsNote')}
        </p>
      </section>

      <style>{`
        .home-page {
          display: flex;
          flex-direction: column;
          gap: 22px;
          min-height: 100dvh;
          justify-content: center;
          padding-top: 28px;
          padding-bottom: 36px;
        }
        .home-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 8px;
        }
        .home-hero { animation: rise-in .55s ease both; }
        .home-brand {
          font-size: clamp(2.6rem, 12vw, 3.4rem);
          margin: 0;
          background: linear-gradient(120deg, #1a1c19 20%, #2f6b5a 55%, #c4783a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: float-y 5s ease-in-out infinite;
        }
        .home-cta { margin-top: 22px; }
        .home-flow { padding: 18px; animation: rise-in .7s ease .08s both; }
        .flow-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 14px;
        }
        .flow-list li {
          display: grid;
          gap: 2px;
          padding-left: 14px;
          border-left: 3px solid var(--accent);
        }
        .flow-list strong { font-size: 0.98rem; }
        .flow-list span { color: var(--ink-soft); font-size: 0.88rem; line-height: 1.4; }
      `}</style>
    </main>
  )
}
