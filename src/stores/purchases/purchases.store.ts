import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  CreatePurchaseCommand,
  CreatePurchasePaymentCommand,
  UpdatePurchaseStatusCommand,
} from '@/core/purchases/entities/command/purchase.commands'
import type { Purchase } from '@/core/purchases/entities/view/purchase.view'
import { PurchasesService } from '@/core/purchases/services/purchases.service'
import {
  PAYMENT_STATUS_FILTER_ALL,
  type PaymentStatusFilter,
} from '@/core/shared/enums/payment-status.enum'
import {
  PURCHASE_STATUS_FILTER_ALL,
  type PurchaseStatusFilter,
} from '@/core/shared/enums/purchase-status.enum'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const usePurchasesStore = defineStore('purchases', () => {
  const purchasesService = PurchasesService.getInstance()
  const selectedPurchase = ref<Purchase | null>(null)
  const statusFilter = ref<PurchaseStatusFilter>(PURCHASE_STATUS_FILTER_ALL)
  const paymentStatusFilter = ref<PaymentStatusFilter>(PAYMENT_STATUS_FILTER_ALL)
  const supplierFilter = ref<number | null>(null)
  const dateFromFilter = ref<string | null>(null)
  const dateToFilter = ref<string | null>(null)
  const minTotalFilter = ref<number | null>(null)
  const maxTotalFilter = ref<number | null>(null)

  const list = createPaginatedList<Purchase>((params) =>
    purchasesService.getPurchases({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
      status:
        statusFilter.value === PURCHASE_STATUS_FILTER_ALL
          ? undefined
          : statusFilter.value,
      paymentStatus:
        paymentStatusFilter.value === PAYMENT_STATUS_FILTER_ALL
          ? undefined
          : paymentStatusFilter.value,
      supplierId: supplierFilter.value ?? undefined,
      dateFrom: dateFromFilter.value ?? undefined,
      dateTo: dateToFilter.value ?? undefined,
      minTotal: minTotalFilter.value ?? undefined,
      maxTotal: maxTotalFilter.value ?? undefined,
    }),
  )

  const hasAdvancedFilters = computed(
    () =>
      statusFilter.value !== PURCHASE_STATUS_FILTER_ALL ||
      paymentStatusFilter.value !== PAYMENT_STATUS_FILTER_ALL ||
      supplierFilter.value !== null ||
      dateFromFilter.value !== null ||
      dateToFilter.value !== null ||
      minTotalFilter.value !== null ||
      maxTotalFilter.value !== null,
  )

  function selectPurchase(purchase: Purchase | null): void {
    selectedPurchase.value = purchase
  }

  function setStatusFilter(filter: PurchaseStatusFilter): void {
    if (filter === statusFilter.value) {
      return
    }

    statusFilter.value = filter
    void list.reloadFromFirstPage()
  }

  function setPaymentStatusFilter(filter: PaymentStatusFilter): void {
    if (filter === paymentStatusFilter.value) {
      return
    }

    paymentStatusFilter.value = filter
    void list.reloadFromFirstPage()
  }

  function setSupplierFilter(supplierId: number | null): void {
    if (supplierFilter.value === supplierId) {
      return
    }

    supplierFilter.value = supplierId
    void list.reloadFromFirstPage()
  }

  function setDateRangeFilter(from: string | null, to: string | null): void {
    if (dateFromFilter.value === from && dateToFilter.value === to) {
      return
    }

    dateFromFilter.value = from
    dateToFilter.value = to
    void list.reloadFromFirstPage()
  }

  function setTotalFilter(min: number | null, max: number | null): void {
    if (minTotalFilter.value === min && maxTotalFilter.value === max) {
      return
    }

    minTotalFilter.value = min
    maxTotalFilter.value = max
    void list.reloadFromFirstPage()
  }

  function clearAdvancedFilters(): void {
    const hadFilters = hasAdvancedFilters.value
    statusFilter.value = PURCHASE_STATUS_FILTER_ALL
    paymentStatusFilter.value = PAYMENT_STATUS_FILTER_ALL
    supplierFilter.value = null
    dateFromFilter.value = null
    dateToFilter.value = null
    minTotalFilter.value = null
    maxTotalFilter.value = null

    if (hadFilters) {
      void list.reloadFromFirstPage()
    }
  }

  async function createPurchase(command: CreatePurchaseCommand): Promise<Purchase> {
    try {
      const created = await purchasesService.createPurchase(command)
      await list.reload()
      return created
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function updatePurchaseStatus(
    command: UpdatePurchaseStatusCommand,
  ): Promise<Purchase> {
    try {
      const updated = await purchasesService.updatePurchaseStatus(command)
      selectedPurchase.value = updated
      return updated
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function createPurchasePayment(
    command: CreatePurchasePaymentCommand,
  ): Promise<void> {
    try {
      await purchasesService.createPurchasePayment(command)
      selectedPurchase.value = await purchasesService.getPurchase({
        id: command.purchaseId,
      })
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function loadPurchase(id: number): Promise<Purchase> {
    try {
      const purchase = await purchasesService.getPurchase({ id })
      selectedPurchase.value = purchase
      return purchase
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  return {
    purchases: list.items,
    selectedPurchase,
    statusFilter,
    paymentStatusFilter,
    supplierFilter,
    dateFromFilter,
    dateToFilter,
    minTotalFilter,
    maxTotalFilter,
    hasAdvancedFilters,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchPurchases: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    setStatusFilter,
    setPaymentStatusFilter,
    setSupplierFilter,
    setDateRangeFilter,
    setTotalFilter,
    clearAdvancedFilters,
    createPurchase,
    updatePurchaseStatus,
    createPurchasePayment,
    selectPurchase,
    loadPurchase,
  }
})
