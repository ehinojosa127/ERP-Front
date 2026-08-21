import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardSummary } from '@/core/dashboard/entities/view/dashboard.view'
import { DashboardService } from '@/core/dashboard/services/dashboard.service'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useDashboardStore = defineStore('dashboard', () => {
  const dashboardService = DashboardService.getInstance()
  const summary = ref<DashboardSummary | null>(null)
  const isLoading = ref(false)
  const errorMessage = ref('')

  async function fetchSummary(): Promise<void> {
    isLoading.value = true
    errorMessage.value = ''

    try {
      summary.value = await dashboardService.getSummary()
    } catch (caught) {
      errorMessage.value = normalizeError(caught).message
      summary.value = null
    } finally {
      isLoading.value = false
    }
  }

  return {
    summary,
    isLoading,
    errorMessage,
    fetchSummary,
  }
})
