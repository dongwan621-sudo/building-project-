import type { WorkflowStep } from '../types'

const ORDER: WorkflowStep[] = ['scan', 'floorplan', 'space3d', 'studio', 'renders']

const LABELS: Partial<Record<WorkflowStep, string>> = {
  scan: '扫房',
  floorplan: '平面',
  space3d: '三维',
  studio: '出图改图',
  renders: '下载选料',
}

export function StepRail({
  step,
  phase,
}: {
  step: WorkflowStep
  /** studio 内区分第一部分出图 / 第二部分改图 */
  phase?: 'part1' | 'part2'
}) {
  const idx = ORDER.indexOf(step)
  return (
    <div className="step-wrap">
      <div className="step-parts">
        <span className={step === 'scan' || step === 'floorplan' || step === 'space3d' || (step === 'studio' && phase !== 'part2') ? 'on' : ''}>
          第一部分 · 扫房出图
        </span>
        <span className={step === 'studio' && phase === 'part2' || step === 'renders' ? 'on' : ''}>
          第二部分 · 换图改图选料
        </span>
      </div>
      <div className="step-rail" aria-hidden>
        {ORDER.map((s, i) => (
          <span key={s} className={i <= idx ? 'on' : undefined} title={LABELS[s]} />
        ))}
      </div>
      <style>{`
        .step-wrap { margin-bottom: 12px; }
        .step-parts {
          display: flex; gap: 8px; margin-bottom: 8px;
          font-size: .72rem; color: var(--stone);
        }
        .step-parts span {
          flex: 1; text-align: center;
          padding: 4px 6px; border-radius: 8px;
          background: rgba(26,28,25,.05);
        }
        .step-parts span.on {
          color: var(--accent);
          background: var(--accent-soft);
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}
