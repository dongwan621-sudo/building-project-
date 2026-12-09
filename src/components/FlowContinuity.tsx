/** 展示上一步最终效果，保证下一步始终接着它 */

interface Props {
  partLabel: string
  title: string
  subtitle?: string
  baselineLabel?: string
  baselineImage?: string | null
  nextHint?: string
}

export function FlowContinuity({
  partLabel,
  title,
  subtitle,
  baselineLabel = '上一步最终效果',
  baselineImage,
  nextHint,
}: Props) {
  return (
    <section className="panel flow-continuity">
      <div className="row space-between" style={{ marginBottom: 8 }}>
        <span className="chip">{partLabel}</span>
        {nextHint && <span className="muted" style={{ fontSize: '.75rem' }}>{nextHint}</span>}
      </div>
      <h2 className="h2" style={{ margin: '0 0 6px', fontSize: '1.2rem' }}>
        {title}
      </h2>
      {subtitle && <p className="lead" style={{ marginBottom: 10 }}>{subtitle}</p>}
      {baselineImage && (
        <figure className="baseline">
          <img src={baselineImage} alt={baselineLabel} />
          <figcaption>{baselineLabel}</figcaption>
        </figure>
      )}
      <style>{`
        .flow-continuity { padding: 14px; margin-bottom: 12px; }
        .baseline { margin: 0; }
        .baseline img {
          width: 100%; height: 140px; object-fit: cover;
          border-radius: 12px; display: block;
          border: 1px solid var(--line);
        }
        .baseline figcaption {
          margin-top: 6px; font-size: .78rem; color: var(--ink-soft);
        }
      `}</style>
    </section>
  )
}
