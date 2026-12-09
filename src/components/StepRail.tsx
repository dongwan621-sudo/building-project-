import type { WorkflowStep } from '../types'

const ORDER: WorkflowStep[] = ['scan', 'floorplan', 'space3d', 'studio', 'renders']

export function StepRail({ step }: { step: WorkflowStep }) {
  const idx = ORDER.indexOf(step)
  return (
    <div className="step-rail" aria-hidden>
      {ORDER.map((s, i) => (
        <span key={s} className={i <= idx ? 'on' : undefined} />
      ))}
    </div>
  )
}
