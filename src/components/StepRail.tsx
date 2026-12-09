import { useLocale } from '../i18n/LocaleContext'
import type { WorkflowStep } from '../types'

const ORDER: WorkflowStep[] = ['scan', 'floorplan', 'space3d', 'studio', 'renders']

export function StepRail({
  step,
  phase,
}: {
  step: WorkflowStep
  /** studio: part1 generate / part2 revise; renders/materials: part3 */
  phase?: 'part1' | 'part2' | 'part3'
}) {
  const { t } = useLocale()
  const idx = ORDER.indexOf(step)
  const labels: Partial<Record<WorkflowStep, string>> = {
    scan: t('step.scan'),
    floorplan: t('step.floorplan'),
    space3d: t('step.space'),
    studio: t('step.studio'),
    renders: t('step.renders'),
  }

  const part1On =
    step === 'scan' ||
    step === 'floorplan' ||
    step === 'space3d' ||
    (step === 'studio' && phase !== 'part2' && phase !== 'part3')
  const part2On = step === 'studio' && phase === 'part2'
  const part3On = phase === 'part3' || step === 'renders'

  return (
    <div className="step-wrap">
      <div className="step-parts">
        <span className={part1On ? 'on' : undefined}>{t('part1.label')}</span>
        <span className={part2On ? 'on' : undefined}>{t('part2.label')}</span>
        <span className={part3On ? 'on' : undefined}>{t('part3.label')}</span>
      </div>
      <div className="step-rail" aria-hidden>
        {ORDER.map((s, i) => (
          <span key={s} className={i <= idx ? 'on' : undefined} title={labels[s]} />
        ))}
      </div>
      <style>{`
        .step-wrap { margin-bottom: 12px; }
        .step-parts {
          display: flex; gap: 6px; margin-bottom: 10px;
          font-size: 0.75rem; color: var(--stone);
        }
        .step-parts span {
          flex: 1; text-align: center;
          padding: 7px 5px; border-radius: 10px;
          background: rgba(26,28,25,.05);
          line-height: 1.3;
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
