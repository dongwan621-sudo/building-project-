import { useNavigate } from 'react-router-dom'
import { AI_TOOLS } from '../data/aiTools'

interface Props {
  title?: string
}

export function RecommendedTools({ title = '推荐工具' }: Props) {
  const navigate = useNavigate()

  return (
    <section className="rec-tools">
      <h2 className="rec-title">{title}</h2>
      <div className="rec-rail" role="list">
        {AI_TOOLS.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className="rec-card"
            role="listitem"
            onClick={() => navigate(tool.route)}
          >
            <div className="rec-cover">
              <img src={tool.cover} alt="" />
              {tool.id === 'shell-design' && tool.inset && (
                <div className="rec-inset shell">
                  <img src={tool.inset} alt="" />
                  <span className="rec-arrow" style={{ color: tool.accent }}>
                    ↗
                  </span>
                </div>
              )}
              {tool.id === 'renovation' && (
                <div className="rec-split">
                  <span className="split-knob">‹ ›</span>
                </div>
              )}
              {tool.id === 'style-transfer' && tool.inset && (
                <div className="rec-style-thumbs">
                  <img src={tool.cover} alt="" />
                  <img src={tool.inset} alt="" />
                  <span className="rec-arrow curve" style={{ color: tool.accent }}>
                    ↷
                  </span>
                </div>
              )}
              {tool.id === 'furniture-swap' && tool.inset && (
                <div className="rec-swap">
                  <span className="swap-box" />
                  <span className="swap-bubble">
                    <img src={tool.inset} alt="" />
                  </span>
                  <span className="rec-arrow" style={{ color: tool.accent }}>
                    →
                  </span>
                </div>
              )}
            </div>
            <strong>{tool.title}</strong>
            <p>{tool.description}</p>
          </button>
        ))}
      </div>

      <style>{`
        .rec-tools { margin-top: 4px; }
        .rec-title {
          margin: 0 0 12px;
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: .01em;
        }
        .rec-rail {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding: 2px 2px 10px;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }
        .rec-card {
          flex: 0 0 168px;
          width: 168px;
          text-align: left;
          padding: 0;
          border: none;
          background: transparent;
          scroll-snap-align: start;
        }
        .rec-cover {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          border-radius: 16px;
          overflow: hidden;
          background: #ddd;
          box-shadow: 0 8px 20px rgba(26,28,25,.08);
        }
        .rec-cover > img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .rec-card strong {
          display: block;
          margin-top: 10px;
          font-size: .95rem;
          font-weight: 700;
          color: var(--ink);
        }
        .rec-card p {
          margin: 4px 0 0;
          font-size: .78rem;
          line-height: 1.4;
          color: var(--stone);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .rec-inset.shell {
          position: absolute;
          left: 8px;
          bottom: 8px;
          width: 48px;
          height: 36px;
          border-radius: 6px;
          overflow: hidden;
          border: 2px solid #fff;
          box-shadow: 0 4px 10px rgba(0,0,0,.25);
        }
        .rec-inset.shell img { width: 100%; height: 100%; object-fit: cover; }
        .rec-arrow {
          position: absolute;
          font-weight: 800;
          font-size: 1.1rem;
          text-shadow: 0 1px 2px rgba(0,0,0,.2);
          line-height: 1;
        }
        .rec-inset.shell .rec-arrow {
          left: 46px;
          bottom: 18px;
        }
        .rec-split {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 48%, rgba(255,255,255,.55) 50%, transparent 52%);
          pointer-events: none;
        }
        .split-knob {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(255,255,255,.92);
          color: #333;
          font-size: .7rem;
          font-weight: 700;
          display: grid;
          place-items: center;
          box-shadow: 0 2px 8px rgba(0,0,0,.2);
        }
        .rec-style-thumbs {
          position: absolute;
          right: 8px;
          bottom: 8px;
          display: flex;
          gap: 4px;
          align-items: flex-end;
        }
        .rec-style-thumbs img {
          width: 36px;
          height: 28px;
          object-fit: cover;
          border-radius: 5px;
          border: 1.5px solid #fff;
        }
        .rec-style-thumbs .rec-arrow {
          position: static;
          margin: 0 0 6px 2px;
          font-size: 1.2rem;
        }
        .rec-swap {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .swap-box {
          position: absolute;
          left: 18%;
          top: 28%;
          width: 42%;
          height: 48%;
          border: 2px solid #4a90e2;
          border-radius: 4px;
          box-shadow: 0 0 0 1px rgba(255,255,255,.5);
        }
        .swap-bubble {
          position: absolute;
          right: 10px;
          top: 14px;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #fff;
          box-shadow: 0 4px 12px rgba(0,0,0,.25);
        }
        .swap-bubble img { width: 100%; height: 100%; object-fit: cover; }
        .rec-swap .rec-arrow {
          right: 58px;
          top: 34px;
          font-size: 1.3rem;
        }
      `}</style>
    </section>
  )
}
