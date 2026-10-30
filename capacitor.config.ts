import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'pe.confeccioneserika.erp',
  appName: 'Confecciones Erika',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // API de producción es HTTPS; cleartext solo si pruebas contra HTTP en LAN.
    cleartext: false,
  },
  plugins: {
    // HTTP nativo: evita CORS del WebView (Origin https://localhost).
    // FormData (avatar/pagos) sigue por axios; blobs/descargas usan native-files
    // (CapacitorHttp explícito + Filesystem/Share), no fetch().blob() parchado.
    CapacitorHttp: {
      enabled: true,
    },
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#0f172a',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0f172a',
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true,
    },
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
