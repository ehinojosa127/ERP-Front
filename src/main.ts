import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/App.vue'
import { registerDirectives } from '@/directives'
import router from '@/router'
import { ROUTES } from '@/router/routes.constants'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { bootstrapNativeShell } from '@/core/shared/native/bootstrap-native'
import { useAuthStore } from '@/stores/auth/auth.store'
import { useThemeStore } from '@/stores/settings/theme.store'
import '@/app.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
registerDirectives(app)

useThemeStore(pinia).initializeTheme()

/**
 * El adapter avisa cuando el refresh token también expiró: se limpia la sesión
 * y se envía al login. Es el único punto que reacciona a esa condición.
 */
httpAdapter.onSessionExpired(async () => {
  useAuthStore(pinia).clearSession()

  if (router.currentRoute.value.name !== ROUTES.AUTH.LOGIN.NAME) {
    await router.push({
      name: ROUTES.AUTH.LOGIN.NAME,
      query: { redirect: router.currentRoute.value.fullPath },
    })
  }
})

void bootstrapNativeShell().finally(() => {
  app.mount('#app')
})
