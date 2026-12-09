import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useProject } from '../context/ProjectContext'

export function Home() {
  const navigate = useNavigate()
  const { project, setStep } = useProject()

  return (
    <main className="page home-page">
      <header className="home-hero">
        <p className="brand home-brand">宅境</p>
        <h1 className="h1">把真实户型，变成可改的空间效果</h1>
        <p className="lead">
          手机扫房自动生成 CAD 尺寸平面图与三维空间，上传喜欢的效果图，用 AI
          对话直接出图。
        </p>
        <div className="home-cta stack">
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              setStep('scan')
              navigate('/scan')
            }}
          >
            开始扫房
            <ArrowRight size={18} />
          </button>
          {project.scanComplete && (
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate('/studio')}
            >
              继续上次方案
            </button>
          )}
        </div>
      </header>

      <section className="home-flow panel">
        <div className="row space-between" style={{ marginBottom: 12 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            运营工作流
          </h2>
          <span className="chip">
            <Sparkles size={14} /> 一站式
          </span>
        </div>
        <ol className="flow-list">
          <li>
            <strong>扫房建模</strong>
            <span>环拍墙面与地面，重建户型尺寸</span>
          </li>
          <li>
            <strong>CAD 平面图</strong>
            <span>自动标注毫米级开间进深</span>
          </li>
          <li>
            <strong>三维空间</strong>
            <span>可旋转查看真实空间比例</span>
          </li>
          <li>
            <strong>AI 效果图</strong>
            <span>上传参考图 + 对话，生成空间效果</span>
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
        .home-hero {
          animation: rise-in .55s ease both;
        }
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
