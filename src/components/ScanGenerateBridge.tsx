import type { FloorPlan, RenderResult } from '../types'

/** 把整屋扫描结构与已生成效果明确接到下一步改图 */
export function ScanGenerateBridge({
  plan,
  roomId,
  render,
  partLabel = '承接上一步',
}: {
  plan: FloorPlan
  roomId: string | null
  render: RenderResult
  partLabel?: string
}) {
  const room = plan.rooms.find((r) => r.id === roomId) ?? plan.rooms[0]
  const style =
    render.preview.styleLabel ?? render.title ?? '当前生成效果'

  return (
    <section className="panel scan-gen-bridge">
      <div className="row space-between" style={{ marginBottom: 8 }}>
        <span className="chip">{partLabel}</span>
        <span className="muted" style={{ fontSize: '.72rem' }}>
          扫描 → 三维 → 生成效果
        </span>
      </div>

      <ol className="bridge-steps">
        <li>
          <strong>整屋扫描</strong>
          <span>
            {plan.rooms.length} 个房间 · 总面积 {plan.totalAreaSqm.toFixed(1)}㎡ · 精度约 90%+
          </span>
        </li>
        <li>
          <strong>三维空间底座</strong>
          <span>
            {room?.name ?? '当前空间'} · {room?.areaSqm.toFixed(1) ?? '—'}㎡ · 层高{' '}
            {plan.ceilingHeightM}m
          </span>
        </li>
        <li>
          <strong>上一步生成效果</strong>
          <span>{style} · 将作为改图 / 换风格基线</span>
        </li>
      </ol>

      {render.imageUrl && (
        <figure className="bridge-hero">
          <img src={render.imageUrl} alt="上一步生成效果" />
          <figcaption>
            我家「{room?.name ?? render.roomName}」· 扫描结构上的生成效果
          </figcaption>
        </figure>
      )}

      <style>{`
        .scan-gen-bridge { padding: 14px; margin-bottom: 12px; }
        .bridge-steps {
          list-style: none;
          margin: 0 0 12px;
          padding: 0;
          display: grid;
          gap: 8px;
        }
        .bridge-steps li {
          display: grid;
          gap: 2px;
          padding-left: 12px;
          border-left: 3px solid var(--accent);
        }
        .bridge-steps strong { font-size: .9rem; }
        .bridge-steps span {
          color: var(--ink-soft);
          font-size: .78rem;
          line-height: 1.35;
        }
        .bridge-hero { margin: 0; }
        .bridge-hero img {
          width: 100%;
          height: 168px;
          object-fit: cover;
          border-radius: 14px;
          display: block;
          border: 1px solid var(--line);
        }
        .bridge-hero figcaption {
          margin-top: 6px;
          font-size: .78rem;
          color: var(--ink-soft);
        }
      `}</style>
    </section>
  )
}
