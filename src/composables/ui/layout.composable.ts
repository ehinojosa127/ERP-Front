import { storeToRefs } from 'pinia'
import { useLayoutStore } from '@/stores/ui/layout.store'

export function layout() {
  const store = useLayoutStore()
  const { isSidebarCollapsed, isMobileSidebarOpen } = storeToRefs(store)

  return {
    isSidebarCollapsed,
    isMobileSidebarOpen,
    toggleSidebar: store.toggleSidebar,
    openMobileSidebar: store.openMobileSidebar,
    closeMobileSidebar: store.closeMobileSidebar,
  }
}
