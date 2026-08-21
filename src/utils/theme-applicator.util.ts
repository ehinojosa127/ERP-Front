import { THEME_MODE, type ThemeMode } from '@/stores/settings/theme.types'

const DARK_CLASS = 'dark'

export function applyThemeToDocument(theme: ThemeMode): void {
  document.documentElement.classList.toggle(DARK_CLASS, theme === THEME_MODE.DARK)
}

export function resolveSystemTheme(): ThemeMode {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? THEME_MODE.DARK
    : THEME_MODE.LIGHT
}
