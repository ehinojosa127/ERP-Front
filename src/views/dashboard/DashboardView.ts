// OCULTO_FACTURACION_ELECTRONICA: visibilidad centralizada; lógica electrónica conservada.
import { SHOW_ELECTRONIC_BILLING } from '@/core/billing/constants/billing-visibility.constant'
import { computed, defineComponent, onMounted } from 'vue'

import VAlert from '@/components/base/feedback/VAlert.vue'
import VButton from '@/components/base/button/VButton.vue'
import VCard from '@/components/base/card/VCard.vue'
import VEmptyState from '@/components/base/empty-state/VEmptyState.vue'
import VPageLayout from '@/components/base/layout/VPageLayout.vue'
import { dashboardMetrics } from '@/composables/dashboard/dashboard.composable'
import { ORDER_STATUS_LABELS } from '@/core/shared/enums/order-status.enum'
import { formatCurrency } from '@/utils/currency.util'

export default defineComponent({
  name: 'DashboardView',

  components: {
    VAlert,
    VButton,
    VCard,
    VEmptyState,
    VPageLayout,
  },

  setup() {
    const { summary, isLoading, errorMessage, fetchSummary } = dashboardMetrics()

    const maxIncomeExpense = computed(() => {
      const points = summary.value?.incomeVsExpense ?? []
      const values = points.flatMap((item) => [item.income, item.expense])

      return Math.max(1, ...values)
    })

    const maxOrderStatus = computed(() => {
      const points = summary.value?.ordersByStatus ?? []

      return Math.max(1, ...points.map((item) => item.count))
    })

    const maxTopProduct = computed(() => {
      const points = summary.value?.topSellingProducts ?? []

      return Math.max(1, ...points.map((item) => item.quantity))
    })

    function orderStatusLabel(status: string): string {
      return (
        ORDER_STATUS_LABELS[status as keyof typeof ORDER_STATUS_LABELS] ?? status
      )
    }

    function barWidth(value: number, max: number): string {
      return `${Math.max(4, Math.round((value / max) * 100))}%`
    }

    onMounted(() => {
      void fetchSummary()
    })

    return {
    SHOW_ELECTRONIC_BILLING,
      summary,
      isLoading,
      errorMessage,
      maxIncomeExpense,
      maxOrderStatus,
      maxTopProduct,
      orderStatusLabel,
      barWidth,
      formatCurrency,
      refetch: fetchSummary,
    }
  },
})
