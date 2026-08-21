/**
 * Llaves de localStorage. El perfil del usuario no se guarda: se deriva del
 * access token, que ya viaja firmado con esos datos.
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'erp.auth.access-token',
  REFRESH_TOKEN: 'erp.auth.refresh-token',
  THEME: 'app-theme',
  SIDEBAR_COLLAPSED: 'erp.ui.sidebar-collapsed',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
