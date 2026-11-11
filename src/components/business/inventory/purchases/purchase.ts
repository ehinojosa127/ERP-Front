import {
  computed,
  defineComponent,
  onMounted,
  ref,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import type { SelectOption } from '@/components/base/select/VSelect'

import PurchaseActionsModal from '@/components/business/inventory/purchases/modals/purchase-actions-modal/purchase-actions-modal.vue'
import PurchaseDetailModal from '@/components/business/inventory/purchases/modals/purchase-detail-modal/purchase-detail-modal.vue'
import PurchaseFormModal from '@/components/business/inventory/purchases/modals/purchase-form-modal/purchase-form-modal.vue'
import PurchaseTable from '@/components/business/inventory/purchases/purchase-table/purchase-table.vue'

import { purchases } from '@/composables/purchases/purchases.composable'

import type { Purchase } from '@/core/purchases/entities/view/purchase.view'
import { loadLookupOptions } from '@/core/shared/utils/load-lookup-options.util'
import { LOOKUP_PAGE_SIZE } from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  PAYMENT_STATUS,
  PAYMENT_STATUS_FILTER_ALL,
  PAYMENT_STATUS_LABELS,
  type PaymentStatusFilter,
} from '@/core/shared/enums/payment-status.enum'
import {
  PURCHASE_STATUS,
  PURCHASE_STATUS_FILTER_ALL,
  PURCHASE_STATUS_LABELS,
  type PurchaseStatusFilter,
} from '@/core/shared/enums/purchase-status.enum'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'
import { SuppliersService } from '@/core/suppliers/services/suppliers.service'

const SUPPLIER_FILTER_ALL = 'all'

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
  name: 'Purchase',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPagination,
    PurchaseActionsModal,
    PurchaseDetailModal,
    PurchaseFormModal,
    PurchaseTable,
  },

  setup() {
    const {
      purchases: items,
      selectedPurchase,
      statusFilter,
      paymentStatusFilter,
      supplierFilter,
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
      fetchPurchases,
      loadPurchase,
      setSearchTerm,
      setStatusFilter,
      setPaymentStatusFilter,
      setSupplierFilter,
      setDateRangeFilter,
      setTotalFilter,
      clearAdvancedFilters,
      setPage,
    } = purchases()

    const suppliersService = SuppliersService.getInstance()
    const isFormOpen = ref(false)
    const isDetailOpen = ref(false)
    const isActionsOpen = ref(false)
    const isOpeningModal = ref(false)
    const successMessage = ref('')
    const supplierOptions = ref<SelectOption[]>([
      { label: 'Todos los proveedores', value: SUPPLIER_FILTER_ALL },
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
          value === PURCHASE_STATUS_FILTER_ALL
            ? PURCHASE_STATUS_FILTER_ALL
            : (value as PurchaseStatusFilter),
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

    const supplierValue = computed<string>({
      get: () =>
        supplierFilter.value === null
          ? SUPPLIER_FILTER_ALL
          : String(supplierFilter.value),
      set: (value) => {
        if (value === SUPPLIER_FILTER_ALL || value === '') {
          setSupplierFilter(null)
          return
        }

        setSupplierFilter(Number(value))
      },
    })

    const isSupplierFilterActive = computed(() => supplierFilter.value !== null)
    const isStatusFilterActive = computed(
      () => statusFilter.value !== PURCHASE_STATUS_FILTER_ALL,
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

    const statusOptions: SelectOption[] = [
      { label: 'Todos los estados', value: PURCHASE_STATUS_FILTER_ALL },
      {
        label: PURCHASE_STATUS_LABELS[PURCHASE_STATUS.CREATED],
        value: PURCHASE_STATUS.CREATED,
      },
      {
        label: PURCHASE_STATUS_LABELS[PURCHASE_STATUS.SHIPPED],
        value: PURCHASE_STATUS.SHIPPED,
      },
      {
        label: PURCHASE_STATUS_LABELS[PURCHASE_STATUS.IN_WAREHOUSE],
        value: PURCHASE_STATUS.IN_WAREHOUSE,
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

    async function loadSupplierOptions(): Promise<void> {
      const result = await loadLookupOptions((page) => suppliersService.getSuppliers({ page, perPage: LOOKUP_PAGE_SIZE }))

      supplierOptions.value = [
        { label: 'Todos los proveedores', value: SUPPLIER_FILTER_ALL },
        ...result.items.map((item) => ({
          label: supplierDisplayName(item),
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

    function clearSupplierFilter(): void {
      setSupplierFilter(null)
    }

    function clearStatusFilter(): void {
      setStatusFilter(PURCHASE_STATUS_FILTER_ALL)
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
      isFormOpen.value = true
    }

    async function openDetail(target: Purchase): Promise<void> {
      if (isOpeningModal.value) {
        return
      }

      isOpeningModal.value = true

      try {
        await loadPurchase(target.id)
        isDetailOpen.value = true
      } finally {
        isOpeningModal.value = false
      }
    }

    async function openActions(target: Purchase): Promise<void> {
      if (isOpeningModal.value) {
        return
      }

      isOpeningModal.value = true

      try {
        await loadPurchase(target.id)
        isActionsOpen.value = true
      } finally {
        isOpeningModal.value = false
      }
    }

    function handleSaved(purchaseNumber?: string): void {
      if (purchaseNumber) {
        successMessage.value = `Compra creada. Número: ${purchaseNumber}`
      } else {
        successMessage.value = 'Compra registrada correctamente.'
      }

      void fetchPurchases()
    }

    function handleUpdated(): void {
      successMessage.value = 'Compra actualizada correctamente.'
      void fetchPurchases()
    }

    function handleRetry(): void {
      void fetchPurchases()
    }

    onMounted(() => {
      syncDrafts()
      void loadSupplierOptions()
      handleRetry()
    })

    return {
      purchases: items,
      selectedPurchase,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      statusValue,
      paymentStatusValue,
      supplierValue,
      statusOptions,
      paymentStatusOptions,
      supplierOptions,
      dateFromDraft,
      dateToDraft,
      minTotalDraft,
      maxTotalDraft,
      isSupplierFilterActive,
      isStatusFilterActive,
      isPaymentStatusFilterActive,
      isDateFilterActive,
      isTotalFilterActive,
      hasAdvancedFilters,
      listStatus: status,
      isFormOpen,
      isDetailOpen,
      isActionsOpen,
      successMessage,
      openCreateForm,
      openDetail,
      openActions,
      handleSaved,
      handleUpdated,
      handleRetry,
      setPage,
      applyDateFilter,
      applyTotalFilter,
      clearSupplierFilter,
      clearStatusFilter,
      clearPaymentStatusFilter,
      clearDateFilter,
      clearTotalFilter,
      clearAllAdvancedFilters,
      createPermission: PERMISSION_REQUIREMENTS.PURCHASES_CREATE,
    }
  },
})
