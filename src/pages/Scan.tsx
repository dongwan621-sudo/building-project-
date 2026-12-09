import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, CheckCircle2, Loader2 } from 'lucide-react'
import { StepRail } from '../components/StepRail'
import { useProject } from '../context/ProjectContext'
import { generateFloorPlanFromScan, simulateScan } from '../lib/mockAi'

export function Scan() {
  const navigate = useNavigate()
  const { project, setStep, setScanProgress, completeScan } = useProject()
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'building' | 'done'>(
    project.scanComplete ? 'done' : 'idle',
  )
  const running = useRef(false)

  useEffect(() => {
    setStep('scan')
  }, [setStep])

  async function startScan() {
    if (running.current) return
    running.current = true
    setPhase('scanning')
    setScanProgress(0)
    try {
      for await (const p of simulateScan()) {
        setScanProgress(p)
      }
      setPhase('building')
      const plan = await generateFloorPlanFromScan()
      completeScan(plan)
      setPhase('done')
    } finally {
      running.current = false
    }
  }

  return (
    <main className="page">
      <StepRail step="scan" />
      <p className="brand muted" style={{ marginBottom: 6 }}>
        宅境 · 扫房
      </p>
      <h1 className="h2">用手机扫描房屋</h1>
      <p className="lead" style={{ marginBottom: 18 }}>
        沿房间缓慢环拍，系统会识别墙体、门洞与净空，自动重建带尺寸的平面图。
      </p>

      <div className={`scan-stage panel ${phase}`}>
        <div className="scan-viewport">
          <div className="scan-grid" />
          {phase === 'scanning' && <div className="scan-beam" />}
          <div className="scan-ring" />
          <div className="scan-core">
            {phase === 'idle' && <Camera size={36} />}
            {phase === 'scanning' && <Loader2 size={36} className="spin" />}
            {phase === 'building' && <Loader2 size={36} className="spin" />}
            {phase === 'done' && <CheckCircle2 size={36} />}
          </div>
          <p className="scan-status">
            {phase === 'idle' && '准备开始扫描'}
            {phase === 'scanning' && `重建点云中 ${project.scanProgress}%`}
            {phase === 'building' && '生成 CAD 尺寸平面图…'}
            {phase === 'done' && '平面图已生成'}
          </p>
        </div>
        <div className="scan-meter">
          <div style={{ width: `${project.scanProgress}%` }} />
        </div>
      </div>

      <div className="stack" style={{ marginTop: 16 }}>
        {phase !== 'done' ? (
          <button
            className="btn btn-primary btn-block"
            onClick={startScan}
            disabled={phase === 'scanning' || phase === 'building'}
          >
            {phase === 'idle' ? '开始扫房' : '处理中…'}
          </button>
        ) : (
          <button
            className="btn btn-accent btn-block"
            onClick={() => navigate('/floorplan')}
          >
            查看 CAD 平面图
          </button>
        )}
        <p className="muted" style={{ textAlign: 'center' }}>
          演示模式：使用示例户型模拟扫描与重建结果
        </p>
      </div>

      <style>{`
        .scan-stage { padding: 14px; overflow: hidden; }
        .scan-viewport {
          position: relative;
          height: 280px;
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
          position: absolute; bottom: 16px; margin: 0;
          font-size: .9rem; letter-spacing: .02em; z-index: 2;
        }
        .scan-meter {
          margin-top: 12px; height: 6px; border-radius: 999px;
          background: rgba(26,28,25,.08); overflow: hidden;
        }
        .scan-meter > div {
          height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-2));
          transition: width .25s ease;
        }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  )
}
