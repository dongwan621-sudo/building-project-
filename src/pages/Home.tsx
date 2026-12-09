import { useNavigate } from 'react-router-dom'
import { ArrowRight, ScanLine, Sparkles } from 'lucide-react'
import { useProject } from '../context/ProjectContext'

export function Home() {
  const navigate = useNavigate()
  const { project, setStep } = useProject()

  return (
    <main className="page home-page">
      <header className="home-hero">
        <p className="brand home-brand">宅境</p>
        <h1 className="h1">网上好看的效果图，放到我家客厅什么样？</h1>
        <p className="lead">
          手机扫房自动生成平面图与三维空间；上传你收藏的效果图，按自家户型深度出图；不满意再跟
          AI 改到合适。
        </p>
        <div className="home-cta stack">
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              setStep('scan')
              navigate('/scan')
            }}
          >
            <ScanLine size={18} />
            回家扫房，开始体验
            <ArrowRight size={18} />
          </button>
          {project.scanComplete && (
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate('/studio')}
            >
              已有户型 · 上传喜欢的图出效果
            </button>
          )}
        </div>
      </header>

      <section className="home-flow panel">
        <div className="row space-between" style={{ marginBottom: 12 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            真实使用路径
          </h2>
          <span className="chip">
            <Sparkles size={14} /> 深度出图
          </span>
        </div>
        <ol className="flow-list">
          <li>
            <strong>1. 收藏喜欢的效果图</strong>
            <span>网上看到好看的空间，先存下来当风格参考</span>
          </li>
          <li>
            <strong>2. 扫自家空间</strong>
            <span>手机环拍 → CAD 尺寸平面图 → 三维空间结构</span>
          </li>
          <li>
            <strong>3. 把参考图放到我家</strong>
            <span>上传喜欢的图，按客厅三维结构自动深度出图</span>
          </li>
          <li>
            <strong>4. AI 沟通修改</strong>
            <span>光线、沙发、材质不对？对话触发光影重绘 / 精准重绘</span>
          </li>
          <li>
            <strong>5. 下载与选料</strong>
            <span>下载效果图，按最终效果生成用料表并查看商家报价</span>
          </li>
        </ol>
      </section>

      <style>{`
        .home-page {
          display: flex;
          flex-direction: column;
          gap: 22px;
          min-height: 100dvh;
          justify-content: center;
          padding-top: 36px;
          padding-bottom: 36px;
        }
        .home-hero { animation: rise-in .55s ease both; }
        .home-brand {
          font-size: clamp(2.6rem, 12vw, 3.4rem);
          margin: 0 0 18px;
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
