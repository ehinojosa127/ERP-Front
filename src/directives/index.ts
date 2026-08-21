import type { App } from 'vue'
import { permissionDirective } from '@/directives/permission.directive'

export const DIRECTIVE_NAMES = {
  PERMISSION: 'permission',
} as const

export function registerDirectives(app: App): void {
  app.directive(DIRECTIVE_NAMES.PERMISSION, permissionDirective)
}
