import 'vue-router'
import type { PermissionMode } from '@/core/shared/enums/permission-mode.enum'

declare module 'vue-router' {
  interface RouteMeta {
    /** Rutas accesibles sin sesión (login). */
    isPublic?: boolean
    /** Ids de permiso requeridos para entrar a la ruta. */
    permissions?: readonly number[]
    /** Cómo se combinan esos permisos. Por defecto se exigen todos. */
    mode?: PermissionMode
    /** Título mostrado en el top banner. */
    title?: string
  }
}
