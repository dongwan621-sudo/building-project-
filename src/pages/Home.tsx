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
        <h1 className="h1">整屋扫描后，把喜欢的参考图放到我家</h1>
        <p className="lead">
          对着改造空间整屋拍照扫描，生成完整 CAD 平面与三维（尺寸精度约
          90%）；再点选需求、上传喜欢的参考图，自动出空间效果图。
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
            开始整屋扫描
            <ArrowRight size={18} />
          </button>
          {project.scanComplete && (
            <button
              className="btn btn-ghost btn-block"
              onClick={() => navigate('/studio')}
            >
              已有结构 · 去配置需求出效果图
            </button>
          )}
        </div>
      </header>

      <section className="home-flow panel">
        <div className="row space-between" style={{ marginBottom: 12 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            第一部分工作流
          </h2>
          <span className="chip">
            <Sparkles size={14} /> 毛坯设计
          </span>
        </div>
        <ol className="flow-list">
          <li>
            <strong>1. 整屋拍照扫描</strong>
            <span>覆盖全部房间，才能生成完整平面；尺寸精度约 90%</span>
          </li>
          <li>
            <strong>2. CAD 平面图</strong>
            <span>自动标注开间进深与房间面积</span>
          </li>
          <li>
            <strong>3. 三维空间图</strong>
            <span>按真实比例挤出墙体与层高</span>
          </li>
          <li>
            <strong>4. 点选需求 + 参考图</strong>
            <span>空间类型、家具清单，上传或点选喜欢的风格图</span>
          </li>
          <li>
            <strong>5. 自动生成效果图</strong>
            <span>再对话修改、下载、选料与商家报价</span>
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
