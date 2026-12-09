import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ScanLine } from 'lucide-react'
import { LanguagePicker } from '../components/LanguagePicker'
import { RecommendedTools } from '../components/RecommendedTools'
import { useProject } from '../context/ProjectContext'
import { useLocale } from '../i18n/LocaleContext'

/**
 * 推荐工具仅作为第二部分入口（需先有第一部分效果图）。
 * 毛坯设计会回到扫房 / 出图主流程。
 */
export function AiDesignPage() {
  const navigate = useNavigate()
  const { t } = useLocale()
  const { project } = useProject()
  const hasRender = project.renders.some((r) => r.status === 'ready' && r.imageUrl)

  return (
    <main className="page ai-design-page">
      <header className="ai-head">
        <button type="button" className="back" onClick={() => navigate('/')}>
          <ArrowLeft size={18} />
        </button>
        <h1 className="ai-title">第二部分 · 局部改图</h1>
        <LanguagePicker mode="compact" />
      </header>
      <p className="lead ai-lead">
        {hasRender
          ? '在已有空间效果上换单品、换风格；满意后可下载并查找商家报价。'
          : '请先完成第一部分：扫描户型 → 平面 / 三维 → 选参考图出效果，再使用这些工具。'}
      </p>

      {!hasRender ? (
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => navigate(project.scanComplete ? '/studio' : '/scan')}
        >
          <ScanLine size={18} />
          {project.scanComplete ? t('home.ctaStudio') : t('home.ctaScan')}
        </button>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-accent btn-block"
            style={{ marginBottom: 16 }}
            onClick={() => navigate('/studio')}
          >
            去工作室：上传喜欢的沙发等单品替换
          </button>
          <RecommendedTools />
          <p className="muted" style={{ marginTop: 12, fontSize: '.85rem' }}>
            「毛坯设计」会回到第一部分出图表单；「家具替换 / 风格转换」用于第二部分微调。
          </p>
        </>
      )}

      <style>{`
        .ai-design-page {
          padding-top: max(12px, env(safe-area-inset-top));
          padding-bottom: 28px;
        }
        .ai-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
        }
        .back {
          width: 40px; height: 40px; border-radius: 12px;
          display: grid; place-items: center;
          border: 1px solid var(--line-strong);
          background: rgba(255,255,255,.55);
          flex-shrink: 0;
        }
        .ai-title {
          margin: 0;
          flex: 1;
          text-align: center;
          font-size: 1.05rem;
          font-weight: 700;
        }
        .ai-lead {
          text-align: center;
          margin: 0 0 18px;
          font-size: .9rem;
        }
      `}</style>
    </main>
  )
}
