import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, CheckCircle2, Loader2, Ruler } from 'lucide-react'
import { StepRail } from '../components/StepRail'
import { SCAN_ROOMS } from '../data/renderForm'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'
import { generateFloorPlanFromScan, simulateScan } from '../lib/mockAi'

export function Scan() {
  const navigate = useNavigate()
  const { project, setStep, setScanProgress, completeScan } = useProject()
  const { t } = useLocale()
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'building' | 'done'>(
    project.scanComplete ? 'done' : 'idle',
  )
  const [covered, setCovered] = useState(
    project.scanComplete ? SCAN_ROOMS.length : 0,
  )
  const [accuracy, setAccuracy] = useState(project.scanComplete ? 92 : 0)
  const running = useRef(false)

  useEffect(() => {
    setStep('scan')
  }, [setStep])

  async function startScan() {
    if (running.current) return
    running.current = true
    setPhase('scanning')
    setScanProgress(0)
    setCovered(0)
    setAccuracy(0)
    try {
      for await (const p of simulateScan()) {
        setScanProgress(p)
        setCovered(Math.min(SCAN_ROOMS.length, Math.ceil((p / 100) * SCAN_ROOMS.length)))
        // 整屋覆盖后尺寸精度逼近 90%+
        setAccuracy(Math.min(93, Math.round(48 + p * 0.45)))
      }
      setPhase('building')
      setAccuracy(91)
      const plan = await generateFloorPlanFromScan()
      completeScan(plan)
      setAccuracy(92)
      setCovered(SCAN_ROOMS.length)
      setPhase('done')
    } finally {
      running.current = false
    }
  }

  return (
    <main className="page">
      <StepRail step="scan" phase="part1" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        {t('scan.brand')}
      </p>
      <h1 className="h2">{t('scan.title')}</h1>
      <p className="lead" style={{ marginBottom: 14 }}>
        {t('scan.lead')}
      </p>

      <section className="panel tip-card">
        <div className="row space-between">
          <strong>{t('scan.reqTitle')}</strong>
          <span className="chip">
            <Ruler size={14} /> {t('scan.accuracy')}
          </span>
        </div>
        <ul className="tip-list">
          <li>{t('scan.tip1')}</li>
          <li>{t('scan.tip2')}</li>
          <li>{t('scan.tip3')}</li>
        </ul>
      </section>

      <div className={`scan-stage panel ${phase}`}>
        <div className="scan-viewport">
          <div className="scan-grid" />
          {phase === 'scanning' && <div className="scan-beam" />}
          <div className="scan-ring" />
          <div className="scan-core">
            {phase === 'idle' && <Camera size={36} />}
            {(phase === 'scanning' || phase === 'building') && (
              <Loader2 size={36} className="spin" />
            )}
            {phase === 'done' && <CheckCircle2 size={36} />}
          </div>
          <p className="scan-status">
            {phase === 'idle' && t('scan.start')}
            {phase === 'scanning' &&
              `${t('scan.scanning')} ${project.scanProgress}% · ${accuracy}%`}
            {phase === 'building' && t('scan.building')}
            {phase === 'done' && `${t('scan.done')} · ${accuracy}%`}
          </p>
        </div>
        <div className="scan-meter">
          <div style={{ width: `${project.scanProgress}%` }} />
        </div>
        <div className="acc-row">
          <span>
            {t('scan.covered')} {covered}/{SCAN_ROOMS.length}
          </span>
          <span>
            {accuracy}%
          </span>
        </div>
      </div>

      <section className="room-cover">
        {SCAN_ROOMS.map((name, i) => (
          <span key={name} className={`cover-chip ${i < covered ? 'on' : ''}`}>
            {name}
          </span>
        ))}
      </section>

      <div className="stack" style={{ marginTop: 16 }}>
        {phase !== 'done' ? (
          <button
            className="btn btn-primary btn-block"
            onClick={startScan}
            disabled={phase === 'scanning' || phase === 'building'}
          >
            {phase === 'idle' ? t('scan.start') : t('studio.processing')}
          </button>
        ) : (
          <>
            <button
              className="btn btn-accent btn-block"
              onClick={() => navigate('/floorplan')}
            >
              {t('scan.nextCad')}
            </button>
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate('/space')}
            >
              {t('nav.space')}
            </button>
          </>
        )}
      </div>

      <style>{`
        .tip-card { padding: 14px; margin-bottom: 14px; }
        .tip-list {
          margin: 10px 0 0;
          padding-left: 18px;
          color: var(--ink-soft);
          font-size: .88rem;
          line-height: 1.5;
        }
        .scan-stage { padding: 14px; overflow: hidden; }
        .scan-viewport {
          position: relative;
          height: 260px;
          border-radius: 14px;
          background:
            linear-gradient(160deg, rgba(26,28,25,.88), rgba(47,107,90,.55)),
            #1a1c19;
          color: #f4f0e8;
          display: grid;
          place-items: center;
          overflow: hidden;
        }
        .scan-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(244,240,232,.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(244,240,232,.08) 1px, transparent 1px);
          background-size: 24px 24px;
        }
        .scan-beam {
          position: absolute; left: 0; right: 0; height: 38%;
          background: linear-gradient(180deg, transparent, rgba(196,120,58,.35), transparent);
          animation: scan-sweep 2.1s linear infinite;
        }
        .scan-ring {
          position: absolute;
          width: 140px; height: 140px;
          border: 1px solid rgba(244,240,232,.35);
          border-radius: 50%;
        }
        .scanning .scan-ring::after,
        .building .scan-ring::after {
          content: '';
          position: absolute; inset: -10px;
          border: 2px solid rgba(196,120,58,.55);
          border-radius: 50%;
          animation: pulse-ring 1.6s ease-out infinite;
        }
        .scan-core {
          position: relative; z-index: 2;
          width: 88px; height: 88px;
          border-radius: 50%;
          display: grid; place-items: center;
          background: rgba(244,240,232,.1);
          backdrop-filter: blur(6px);
        }
        .scan-status {
          position: absolute; bottom: 16px; left: 12px; right: 12px;
          margin: 0; text-align: center;
          font-size: .86rem; letter-spacing: .02em; z-index: 2;
        }
        .scan-meter {
          margin-top: 12px; height: 6px; border-radius: 999px;
          background: rgba(26,28,25,.08); overflow: hidden;
        }
        .scan-meter > div {
          height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-2));
          transition: width .25s ease;
        }
        .acc-row {
          display: flex; justify-content: space-between;
          margin-top: 8px; font-size: .8rem; color: var(--ink-soft);
        }
        .room-cover {
          display: flex; flex-wrap: wrap; gap: 6px;
          margin-top: 12px;
        }
        .cover-chip {
          padding: 6px 10px;
          border-radius: 999px;
          border: 1px solid var(--line);
          font-size: .75rem;
          color: var(--stone);
          background: rgba(255,255,255,.35);
        }
        .cover-chip.on {
          color: var(--accent);
          border-color: var(--accent);
          background: var(--accent-soft);
          font-weight: 600;
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  )
}
