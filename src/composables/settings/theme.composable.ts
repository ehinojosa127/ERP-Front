import { storeToRefs } from 'pinia'
import { useThemeStore } from '@/stores/settings/theme.store'

export function theme() {
  const themeStore = useThemeStore()
  const { currentTheme, isDark } = storeToRefs(themeStore)

  return {
    currentTheme,
    isDark,
    setTheme: themeStore.setTheme,
    toggleTheme: themeStore.toggleTheme,
  }
}
