import type { RouteLocationNormalized, Router } from 'vue-router'
import { AUTH_STATUS } from '@/core/shared/enums/auth-status.enum'
import { ROUTES } from '@/router/routes.constants'
import { useAuthStore } from '@/stores/auth/auth.store'
import { hasPermissions } from '@/utils/permission.util'

type GuardResult = true | { name: string; query?: Record<string, string> }

/**
 * Autenticación y autorización de cada navegación. Los permisos se declaran en
 * `meta` y se resuelven con los utils compartidos; el guard no sabe nada de
 * bitmasks.
 *
 * Si el usuario no tiene permiso, se redirige al dashboard. Si el destino
 * denegado es el propio dashboard (o no se puede usar como fallback), se va a
 * ajustes para evitar bucles infinitos de redirección.
 */
async function resolveNavigation(
  to: RouteLocationNormalized,
): Promise<GuardResult> {
  const authStore = useAuthStore()

  if (authStore.status === AUTH_STATUS.UNKNOWN) {
    await authStore.restoreSession()
  }

  if (to.meta.isPublic) {
    return authStore.isAuthenticated ? { name: ROUTES.DASHBOARD.NAME } : true
  }

  if (!authStore.isAuthenticated) {
    return { name: ROUTES.AUTH.LOGIN.NAME, query: { redirect: to.fullPath } }
  }

  const requiredPermissions = to.meta.permissions ?? []

  if (requiredPermissions.length === 0) {
    return true
  }

  const isAuthorized = hasPermissions(authStore.permissionsMask, {
    permissions: requiredPermissions,
    mode: to.meta.mode,
  })

  if (isAuthorized) {
    return true
  }

  // Nunca redirigir a la misma ruta: provoca bucle infinito (p. ej. /dashboard
  // → denegado → /dashboard → …).
  if (to.name === ROUTES.DASHBOARD.NAME) {
    return { name: ROUTES.SETTINGS.NAME }
  }

  return { name: ROUTES.DASHBOARD.NAME }
}

export function registerRouterGuards(router: Router): void {
  router.beforeEach((to) => resolveNavigation(to))
}
