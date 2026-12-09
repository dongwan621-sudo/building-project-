import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Download,
  ShoppingBag,
  Sofa,
  Sparkles,
} from 'lucide-react'

interface Props {
  roomName: string
  conceptUrl: string
  conceptName: string
  effectUrl: string
  /** review = 概念出图后；final = 替换确认后的最终效果 */
  stage?: 'review' | 'final'
  replacedLabel?: string | null
  onReplaceItem: () => void
  onFindProducts: () => void
  onSave: () => void
  onBackToConfig: () => void
}

/** 效果展示过程：对照揭示 → 换单品 / 保存 / 进产品区找材料商家 */
export function EffectShowcase({
  roomName,
  conceptUrl,
  conceptName,
  effectUrl,
  stage = 'review',
  replacedLabel,
  onReplaceItem,
  onFindProducts,
  onSave,
  onBackToConfig,
}: Props) {
  const [reveal, setReveal] = useState(0)
  const isFinal = stage === 'final'

  useEffect(() => {
    setReveal(0)
    const t1 = window.setTimeout(() => setReveal(1), 220)
    const t2 = window.setTimeout(() => setReveal(2), 700)
    const t3 = window.setTimeout(() => setReveal(3), 1200)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [effectUrl, stage])

  return (
    <section className="panel showcase">
      <p className="kicker">{isFinal ? '最终效果' : '效果展示'}</p>
      <h2 className="h2" style={{ margin: '4px 0 8px', fontSize: '1.15rem' }}>
        {isFinal
          ? `「${roomName}」最终效果已生成`
          : `「${roomName}」已按概念图生成效果`}
      </h2>
      <p className="muted" style={{ margin: '0 0 14px', fontSize: '.85rem' }}>
        {isFinal
          ? replacedLabel
            ? `已按你选定的「${replacedLabel}」完成替换。可先保存效果图，或进入产品区查找相关材料与商家。`
            : '可先保存效果图，或进入产品区查找相关材料与商家。'
          : '先对照概念与成图；若不喜欢沙发或地毯，可点选后进入搜索区拍照/上网查找替换。'}
      </p>

      {!isFinal && (
        <div className={`compare ${reveal >= 1 ? 'in' : ''}`}>
          <figure>
            <img src={conceptUrl} alt={conceptName} />
            <figcaption>概念图</figcaption>
          </figure>
          <div className={`arrow ${reveal >= 2 ? 'in' : ''}`}>
            <ArrowRight size={18} />
          </div>
          <figure className={`effect ${reveal >= 2 ? 'in' : ''}`}>
            <img src={effectUrl} alt="生成效果" />
            <figcaption>生成效果图</figcaption>
          </figure>
        </div>
      )}

      <div className={`hero ${reveal >= (isFinal ? 1 : 3) ? 'in' : ''}`}>
        <img src={effectUrl} alt="效果图" />
        <span>
          <Sparkles size={14} />{' '}
          {isFinal ? '最终效果 · 可保存或找产品' : '三维空间锁定 · 概念迁移完成'}
        </span>
      </div>

      <div className={`under-actions ${reveal >= (isFinal ? 2 : 3) ? 'in' : ''}`}>
        {isFinal ? (
          <>
            <button type="button" className="btn btn-accent btn-block" onClick={onSave}>
              <Download size={16} />
              保存效果图
            </button>
            <button type="button" className="btn btn-primary btn-block" onClick={onFindProducts}>
              <ShoppingBag size={16} />
              进入产品区 · 找相关材料与商家
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={onReplaceItem}>
              <Sofa size={16} />
              再换一件（沙发 / 地毯）
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-accent btn-block" onClick={onReplaceItem}>
              <Sofa size={16} />
              不喜欢？点选沙发或地毯去搜索替换
            </button>
            <button type="button" className="btn btn-primary btn-block" onClick={onFindProducts}>
              <ShoppingBag size={16} />
              跳过替换 · 进入产品区找材料商家
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={onBackToConfig}>
              返回上一步 · 重新选概念图
            </button>
          </>
        )}
      </div>

      <style>{`
        .showcase { padding: 14px; margin-top: 12px; }
        .kicker {
          margin: 0;
          font-size: .78rem;
          font-weight: 700;
          color: var(--accent);
        }
        .compare {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 8px;
          align-items: center;
          opacity: 0;
          transform: translateY(10px);
          transition: .45s ease;
        }
        .compare.in { opacity: 1; transform: none; }
        .compare figure { margin: 0; }
        .compare img {
          width: 100%;
          height: 96px;
          object-fit: cover;
          border-radius: 12px;
          display: block;
          border: 1px solid var(--line);
        }
        .compare figcaption {
          margin-top: 6px;
          text-align: center;
          font-size: .72rem;
          color: var(--ink-soft);
          font-weight: 600;
        }
        .arrow {
          width: 32px; height: 32px; border-radius: 50%;
          display: grid; place-items: center;
          background: var(--accent-soft);
          color: var(--accent);
          opacity: 0;
          transition: .35s ease;
        }
        .arrow.in { opacity: 1; }
        .effect {
          opacity: 0;
          transform: scale(.96);
          transition: .45s ease;
        }
        .effect.in { opacity: 1; transform: none; }
        .hero {
          margin-top: 14px;
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          opacity: 0;
          transform: translateY(12px);
          transition: .5s ease;
        }
        .hero.in { opacity: 1; transform: none; }
        .hero img {
          width: 100%;
          height: 200px;
          object-fit: cover;
          display: block;
        }
        .hero span {
          position: absolute;
          left: 10px; bottom: 10px;
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 10px;
          border-radius: 999px;
          background: rgba(26,28,25,.72);
          color: #fff;
          font-size: .72rem;
          font-weight: 600;
        }
        .under-actions {
          margin-top: 12px;
          display: grid;
          gap: 8px;
          opacity: 0;
          transition: .4s ease .08s;
        }
        .under-actions.in { opacity: 1; }
      `}</style>
    </section>
  )
}
