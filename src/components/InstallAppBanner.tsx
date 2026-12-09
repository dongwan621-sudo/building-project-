import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { isNativeApp } from '../lib/nativeApp'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** 浏览器端：引导「添加到主屏幕 / 安装 App」；原生壳内不显示 */
export function InstallAppBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  )
  const [hidden, setHidden] = useState(false)
  const [standalone, setStandalone] = useState(false)

  useEffect(() => {
    if (isNativeApp()) return
    const mq = window.matchMedia('(display-mode: standalone)')
    setStandalone(mq.matches)
    const onChange = () => setStandalone(mq.matches)
    mq.addEventListener?.('change', onChange)

    const onBip = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBip)
    return () => {
      mq.removeEventListener?.('change', onChange)
      window.removeEventListener('beforeinstallprompt', onBip)
    }
  }, [])

  if (isNativeApp() || standalone || hidden) return null

  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  return (
    <div className="install-banner">
      <div className="grow">
        <strong>安装到手机使用</strong>
        <p className="muted">
          {isIOS
            ? 'Safari 点分享 →「添加到主屏幕」，即可像 App 一样打开。'
            : deferred
              ? '安装后可从桌面图标打开，全屏使用完整流程。'
              : '用手机浏览器打开本站，即可添加到主屏幕当 App 用。'}
        </p>
      </div>
      {deferred && (
        <button
          type="button"
          className="btn btn-accent"
          onClick={() => {
            void (async () => {
              await deferred.prompt()
              setDeferred(null)
              setHidden(true)
            })()
          }}
        >
          <Download size={16} /> 安装
        </button>
      )}
      <button
        type="button"
        className="icon-close"
        aria-label="关闭"
        onClick={() => setHidden(true)}
      >
        <X size={16} />
      </button>
      <style>{`
        .install-banner {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin: 0 0 14px;
          padding: 12px;
          border-radius: 16px;
          border: 1px solid var(--line-strong);
          background: color-mix(in srgb, var(--accent-soft) 40%, white);
        }
        .install-banner strong {
          display: block;
          font-size: .92rem;
        }
        .install-banner p {
          margin: 4px 0 0;
          font-size: .78rem;
        }
        .install-banner .btn {
          flex-shrink: 0;
          padding: 8px 12px;
          font-size: .82rem;
        }
        .icon-close {
          flex-shrink: 0;
          padding: 4px;
          color: var(--ink-soft);
        }
      `}</style>
    </div>
  )
}
