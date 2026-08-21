/**
 * Branding de Confecciones Erika.
 *
 * Sustituye los archivos en `src/assets/branding/` y actualiza los imports de abajo.
 * - logo.png → logo del ERP (sidebar, login)
 * - login-hero.jpeg → panel derecho del login
 *
 * Favicon: se generan assets en `public/` a partir del logo, con esquinas
 * transparentes (favicon.png / favicon-32.png / favicon.ico). Ver index.html.
 */
import brandLogo from '@/assets/branding/logo.png'
import loginHero from '@/assets/branding/login-hero.jpeg'

export const APP_NAME = 'Confecciones Erika' as const

export const APP_TAGLINE = 'Sistema de gestión' as const

export const BRANDING = {
  logo: brandLogo,
  loginHero: loginHero,
} as const
