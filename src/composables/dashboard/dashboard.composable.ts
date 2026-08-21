import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard/dashboard.store'

export function dashboardMetrics() {
  const store = useDashboardStore()
  const { summary, isLoading, errorMessage } = storeToRefs(store)

  return {
    summary,
    isLoading,
    errorMessage,
    fetchSummary: store.fetchSummary,
  }
}
