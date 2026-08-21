import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  applyThemeToDocument,
  resolveSystemTheme,
} from '@/utils/theme-applicator.util'
import {
  THEME_MODE,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from '@/stores/settings/theme.types'

function readStoredTheme(): ThemeMode | null {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)

  if (stored === THEME_MODE.LIGHT || stored === THEME_MODE.DARK) {
    return stored
  }

  return null
}

export const useThemeStore = defineStore('theme', () => {
  const currentTheme = ref<ThemeMode>(THEME_MODE.LIGHT)

  const isDark = computed(() => currentTheme.value === THEME_MODE.DARK)

  function setTheme(theme: ThemeMode): void {
    currentTheme.value = theme
    applyThemeToDocument(theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }

  function toggleTheme(): void {
    setTheme(isDark.value ? THEME_MODE.LIGHT : THEME_MODE.DARK)
  }

  function initializeTheme(): void {
    setTheme(readStoredTheme() ?? resolveSystemTheme())
  }

  return {
    currentTheme,
    isDark,
    setTheme,
    toggleTheme,
    initializeTheme,
  }
})
