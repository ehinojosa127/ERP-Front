/** Cómo se combinan varios permisos requeridos por una ruta o un elemento. */
export const PERMISSION_MODE = {
  /** Basta con poseer uno de los permisos indicados. */
  OR: 'or',
  /** Se exigen todos los permisos indicados. */
  AND: 'and',
} as const

export type PermissionMode = (typeof PERMISSION_MODE)[keyof typeof PERMISSION_MODE]
