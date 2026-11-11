import { computed, defineComponent, onMounted, ref } from 'vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VPageLayout from '@/components/base/layout/VPageLayout.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import OrderActionsModal from '@/components/business/orders/modals/order-actions-modal/order-actions-modal.vue'
import OrderDetailModal from '@/components/business/orders/modals/order-detail-modal/order-detail-modal.vue'
import OrderFormModal from '@/components/business/orders/modals/order-form-modal/order-form-modal.vue'
import OrderTable from '@/components/business/orders/order-table/order-table.vue'
import { orders } from '@/composables/orders/orders.composable'
import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import { CustomersService } from '@/core/customers/services/customers.service'
import type { Order } from '@/core/orders/entities/view/order.view'
import { loadLookupOptions } from '@/core/shared/utils/load-lookup-options.util'
import { LOOKUP_PAGE_SIZE } from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  ORDER_STATUS,
  ORDER_STATUS_FILTER_ALL,
  ORDER_STATUS_LABELS,
  type OrderStatusFilter,
} from '@/core/shared/enums/order-status.enum'
import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_FILTER_ALL,
  PAYMENT_STATUS_LABELS,
  type PaymentStatusFilter,
} from '@/core/shared/enums/payment-status.enum'
import { normalizeError } from '@/utils/error-normalizer.util'

const CUSTOMER_FILTER_ALL = 'all'

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)

  return Number.isFinite(parsed) ? parsed : null
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()

  return trimmed || null
}

export default defineComponent({
  name: 'Order',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VPagination,
    OrderActionsModal,
    OrderDetailModal,
    OrderFormModal,
    OrderTable,
  },

  setup() {
  const {
    orders: items,
    selectedOrder,
    statusFilter,
    paymentStatusFilter,
    customerFilter,
    dateFromFilter,
    dateToFilter,
    minTotalFilter,
    maxTotalFilter,
    hasAdvancedFilters,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    totalPages,
    totalItems,
    fetchOrders,
    loadOrder,
    updateOrderStatus,
    setSearchTerm,
    setStatusFilter,
    setPaymentStatusFilter,
    setCustomerFilter,
    setDateRangeFilter,
    setTotalFilter,
    clearAdvancedFilters,
    setPage,
  } = orders()

  const customersService = CustomersService.getInstance()
  const isFormOpen = ref(false)
  const isDetailOpen = ref(false)
  const isActionsOpen = ref(false)
  const isConfirmOpen = ref(false)
  const isOpeningModal = ref(false)
  const isCancelling = ref(false)
  const orderToEdit = ref<Order | null>(null)
  const orderToCancel = ref<Order | null>(null)
  const successMessage = ref('')
  const actionError = ref('')
  const customerOptions = ref<SelectOption[]>([
    { label: 'Todos los clientes', value: CUSTOMER_FILTER_ALL },
  ])
  const dateFromDraft = ref('')
  const dateToDraft = ref('')
  const minTotalDraft = ref('')
  const maxTotalDraft = ref('')

  const search = computed<string>({
    get: () => searchTerm.value,
    set: (value) => setSearchTerm(value),
  })

  const statusValue = computed<string>({
    get: () => statusFilter.value,
    set: (value) =>
      setStatusFilter(
        value === ORDER_STATUS_FILTER_ALL
          ? ORDER_STATUS_FILTER_ALL
          : (value as OrderStatusFilter),
      ),
  })

  const paymentStatusValue = computed<string>({
    get: () => paymentStatusFilter.value,
    set: (value) =>
      setPaymentStatusFilter(
        value === PAYMENT_STATUS_FILTER_ALL
          ? PAYMENT_STATUS_FILTER_ALL
          : (value as PaymentStatusFilter),
      ),
  })

  const customerValue = computed<string>({
    get: () =>
      customerFilter.value === null
        ? CUSTOMER_FILTER_ALL
        : String(customerFilter.value),
    set: (value) => {
      if (value === CUSTOMER_FILTER_ALL || value === '') {
        setCustomerFilter(null)
        return
      }

      setCustomerFilter(Number(value))
    },
  })

  const isCustomerFilterActive = computed(() => customerFilter.value !== null)
  const isStatusFilterActive = computed(
    () => statusFilter.value !== ORDER_STATUS_FILTER_ALL,
  )
  const isPaymentStatusFilterActive = computed(
    () => paymentStatusFilter.value !== PAYMENT_STATUS_FILTER_ALL,
  )
  const isDateFilterActive = computed(
    () => dateFromFilter.value !== null || dateToFilter.value !== null,
  )
  const isTotalFilterActive = computed(
    () => minTotalFilter.value !== null || maxTotalFilter.value !== null,
  )

  const cancelMessage = computed(() => {
    const target = orderToCancel.value

    if (!target) {
      return ''
    }

    return `¿Deseas cancelar el pedido ${target.orderNumber}? Se devolverá el stock si hubo salidas de almacén y no se podrá editar ni registrar pagos.`
  })

  const statusOptions: SelectOption[] = [
    { label: 'Todos los estados', value: ORDER_STATUS_FILTER_ALL },
    {
      label: ORDER_STATUS_LABELS[ORDER_STATUS.REGISTERED],
      value: ORDER_STATUS.REGISTERED,
    },
    {
      label: ORDER_STATUS_LABELS[ORDER_STATUS.PREPARING],
      value: ORDER_STATUS.PREPARING,
    },
    {
      label: ORDER_STATUS_LABELS[ORDER_STATUS.SHIPPED],
      value: ORDER_STATUS.SHIPPED,
    },
    {
      label: ORDER_STATUS_LABELS[ORDER_STATUS.CLOSED],
      value: ORDER_STATUS.CLOSED,
    },
    {
      label: ORDER_STATUS_LABELS[ORDER_STATUS.CANCELLED],
      value: ORDER_STATUS.CANCELLED,
    },
  ]

  const paymentStatusOptions: SelectOption[] = [
    { label: 'Todo pago', value: PAYMENT_STATUS_FILTER_ALL },
    {
      label: PAYMENT_STATUS_LABELS[PAYMENT_STATUS.UNPAID],
      value: PAYMENT_STATUS.UNPAID,
    },
    {
      label: PAYMENT_STATUS_LABELS[PAYMENT_STATUS.PARTIALLY_PAID],
      value: PAYMENT_STATUS.PARTIALLY_PAID,
    },
    {
      label: PAYMENT_STATUS_LABELS[PAYMENT_STATUS.PAID],
      value: PAYMENT_STATUS.PAID,
    },
  ]

  async function loadCustomerOptions(): Promise<void> {
    const result = await loadLookupOptions((page) => customersService.getCustomers({ page, perPage: LOOKUP_PAGE_SIZE }))

    customerOptions.value = [
      { label: 'Todos los clientes', value: CUSTOMER_FILTER_ALL },
      ...result.items.map((item: Customer) => ({
        label: customerFullName(item),
        value: String(item.id),
      })),
    ]
  }

  function syncDrafts(): void {
    dateFromDraft.value = dateFromFilter.value ?? ''
    dateToDraft.value = dateToFilter.value ?? ''
    minTotalDraft.value =
      minTotalFilter.value === null ? '' : String(minTotalFilter.value)
    maxTotalDraft.value =
      maxTotalFilter.value === null ? '' : String(maxTotalFilter.value)
  }

  function applyDateFilter(): void {
    setDateRangeFilter(
      normalizeDate(dateFromDraft.value),
      normalizeDate(dateToDraft.value),
    )
  }

  function applyTotalFilter(): void {
    setTotalFilter(
      parseOptionalNumber(minTotalDraft.value),
      parseOptionalNumber(maxTotalDraft.value),
    )
  }

  function clearCustomerFilter(): void {
    setCustomerFilter(null)
  }

  function clearStatusFilter(): void {
    setStatusFilter(ORDER_STATUS_FILTER_ALL)
  }

  function clearPaymentStatusFilter(): void {
    setPaymentStatusFilter(PAYMENT_STATUS_FILTER_ALL)
  }

  function clearDateFilter(): void {
    dateFromDraft.value = ''
    dateToDraft.value = ''
    setDateRangeFilter(null, null)
  }

  function clearTotalFilter(): void {
    minTotalDraft.value = ''
    maxTotalDraft.value = ''
    setTotalFilter(null, null)
  }

  function clearAllAdvancedFilters(): void {
    dateFromDraft.value = ''
    dateToDraft.value = ''
    minTotalDraft.value = ''
    maxTotalDraft.value = ''
    clearAdvancedFilters()
  }

  function openCreateForm(): void {
    orderToEdit.value = null
    actionError.value = ''
    isFormOpen.value = true
  }

  async function openEditForm(target: Order): Promise<void> {
    if (isOpeningModal.value) {
      return
    }

    isOpeningModal.value = true
    actionError.value = ''

    try {
      orderToEdit.value = await loadOrder(target.id)
      isFormOpen.value = true
    } catch (caught) {
      actionError.value = normalizeError(caught).message
    } finally {
      isOpeningModal.value = false
    }
  }

  async function openDetail(target: Order): Promise<void> {
    if (isOpeningModal.value) {
      return
    }

    isOpeningModal.value = true
    actionError.value = ''

    try {
      await loadOrder(target.id)
      isDetailOpen.value = true
    } catch (caught) {
      actionError.value = normalizeError(caught).message
    } finally {
      isOpeningModal.value = false
    }
  }

  async function openActions(target: Order): Promise<void> {
    if (isOpeningModal.value) {
      return
    }

    isOpeningModal.value = true
    actionError.value = ''

    try {
      await loadOrder(target.id)
      isActionsOpen.value = true
    } catch (caught) {
      actionError.value = normalizeError(caught).message
    } finally {
      isOpeningModal.value = false
    }
  }

  function askCancel(target: Order): void {
    orderToCancel.value = target
    actionError.value = ''
    isConfirmOpen.value = true
  }

  async function confirmCancel(): Promise<void> {
    const target = orderToCancel.value

    if (!target || isCancelling.value) {
      return
    }

    isCancelling.value = true

    try {
      await updateOrderStatus({ id: target.id, status: ORDER_STATUS.CANCELLED })
      orderToCancel.value = null
      successMessage.value = `Pedido ${target.orderNumber} cancelado.`
      await fetchOrders()
    } catch (caught) {
      actionError.value = normalizeError(caught).message
    } finally {
      isCancelling.value = false
      isConfirmOpen.value = false
    }
  }

  function handleSaved(orderNumber?: string): void {
    const wasEditing = orderToEdit.value !== null
    orderToEdit.value = null

    if (orderNumber) {
      successMessage.value = wasEditing
        ? `Pedido ${orderNumber} actualizado correctamente.`
        : `Pedido creado. Número: ${orderNumber}`
    } else {
      successMessage.value = wasEditing
        ? 'Pedido actualizado correctamente.'
        : 'Pedido creado correctamente.'
    }

    void fetchOrders()
  }

  function handleUpdated(): void {
    successMessage.value = 'Pedido actualizado correctamente.'
    void fetchOrders()
  }

  function handleRetry(): void {
    void fetchOrders()
  }

  onMounted(() => {
    syncDrafts()
    void loadCustomerOptions()
    handleRetry()
  })

  return {
    orders: items,
    selectedOrder,
    orderToEdit,
    errorMessage,
    actionError,
    currentPage,
    totalPages,
    totalItems,
    search,
    statusValue,
    paymentStatusValue,
    customerValue,
    statusOptions,
    paymentStatusOptions,
    customerOptions,
    dateFromDraft,
    dateToDraft,
    minTotalDraft,
    maxTotalDraft,
    isCustomerFilterActive,
    isStatusFilterActive,
    isPaymentStatusFilterActive,
    isDateFilterActive,
    isTotalFilterActive,
    hasAdvancedFilters,
    listStatus: status,
    isFormOpen,
    isDetailOpen,
    isActionsOpen,
    isConfirmOpen,
    isCancelling,
    cancelMessage,
    successMessage,
    createPermission: PERMISSION_REQUIREMENTS.ORDERS_CREATE,
    openCreateForm,
    openEditForm,
    openDetail,
    openActions,
    askCancel,
    confirmCancel,
    handleSaved,
    handleUpdated,
    handleRetry,
    setPage,
    applyDateFilter,
    applyTotalFilter,
    clearCustomerFilter,
    clearStatusFilter,
    clearPaymentStatusFilter,
    clearDateFilter,
    clearTotalFilter,
    clearAllAdvancedFilters,
  }
  },
})
