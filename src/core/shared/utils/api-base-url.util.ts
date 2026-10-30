/**
 * Prefijo HTTP del backend.
 * - Web (dev / Docker nginx): `/api` (relativo, proxy local).
 * - App nativa (Capacitor): URL absoluta, p. ej. `https://erp.tudominio.com/api`
 *   definida en `.env.mobile` al hacer `npm run build:mobile`.
 */
export function resolveApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL ?? '/api').trim()
  return raw.replace(/\/$/, '') || '/api'
}

/**
 * Origen público del ERP (sin `/api`) para rutas `/storage/...`.
 * En web relativo queda vacío y el navegador usa el mismo host.
 */
export function resolvePublicOrigin(): string {
  const api = resolveApiBaseUrl()
  if (!/^https?:\/\//i.test(api)) {
    return ''
  }

  return api.replace(/\/api\/?$/, '')
}

/** Convierte `/storage/...` o rutas relativas en URL usable en WebView nativo. */
export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null
  }

  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path
  }

  const origin = resolvePublicOrigin()
  if (!origin) {
    return path
  }

  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}
