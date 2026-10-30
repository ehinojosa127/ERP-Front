import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { Keyboard, KeyboardResize } from '@capacitor/keyboard'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'

/**
 * Ajustes nativos al arrancar la WebView (status bar, teclado, back Android).
 * En navegador no hace nada.
 */
export async function bootstrapNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return
  }

  document.documentElement.classList.add('capacitor-native')
  document.documentElement.dataset.platform = Capacitor.getPlatform()

  try {
    await StatusBar.setOverlaysWebView({ overlay: false })
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setBackgroundColor({ color: '#0f172a' })
  } catch {
    // Plugins no disponibles en algunos emuladores / previews.
  }

  try {
    await Keyboard.setResizeMode({ mode: KeyboardResize.Body })
  } catch {
    // iOS / Android según versión del plugin.
  }

  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back()
      return
    }

    void App.exitApp()
  })

  try {
    await SplashScreen.hide({ fadeOutDuration: 200 })
  } catch {
    // Sin splash configurado en nativo aún.
  }
}

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}
