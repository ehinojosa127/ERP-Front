import { defineStore } from 'pinia'
import { ref } from 'vue'
import { STORAGE_KEYS } from '@/core/shared/constants/storage-keys.constant'

function readCollapsedPreference(): boolean {
  return localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true'
}

export const useLayoutStore = defineStore('layout', () => {
  const isSidebarCollapsed = ref(readCollapsedPreference())
  const isMobileSidebarOpen = ref(false)

  function toggleSidebar(): void {
    isSidebarCollapsed.value = !isSidebarCollapsed.value
    localStorage.setItem(
      STORAGE_KEYS.SIDEBAR_COLLAPSED,
      String(isSidebarCollapsed.value),
    )
  }

  function openMobileSidebar(): void {
    isMobileSidebarOpen.value = true
  }

  function closeMobileSidebar(): void {
    isMobileSidebarOpen.value = false
  }

  return {
    isSidebarCollapsed,
    isMobileSidebarOpen,
    toggleSidebar,
    openMobileSidebar,
    closeMobileSidebar,
  }
})
