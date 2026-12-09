import { Capacitor } from '@capacitor/core'

/** 是否运行在 Capacitor 原生壳内（安装版 App） */
export function isNativeApp() {
  return Capacitor.isNativePlatform()
}

export function nativePlatform() {
  return Capacitor.getPlatform()
}

/** 启动时初始化状态栏 / 返回键等原生能力 */
export async function initNativeApp() {
  if (!isNativeApp()) return

  document.documentElement.classList.add('native-app')
  document.documentElement.dataset.platform = nativePlatform()

  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: Style.Light })
    await StatusBar.setBackgroundColor({ color: '#ebe6dc' })
  } catch {
    /* web or plugin unavailable */
  }

  try {
    const { SplashScreen } = await import('@capacitor/splash-screen')
    await SplashScreen.hide()
  } catch {
    /* ignore */
  }

  try {
    const { App } = await import('@capacitor/app')
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back()
      } else {
        void App.exitApp()
      }
    })
  } catch {
    /* ignore */
  }
}

/** 打开系统相机拍照（原生优先，否则回退 input capture） */
export async function takePhotoDataUrl(): Promise<string | null> {
  if (!isNativeApp()) return null
  try {
    const { Camera, CameraResultType, CameraSource } = await import(
      '@capacitor/camera'
    )
    const photo = await Camera.getPhoto({
      quality: 85,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
      correctOrientation: true,
    })
    return photo.dataUrl ?? null
  } catch {
    return null
  }
}
