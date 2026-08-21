import { storeToRefs } from 'pinia'
import { usePurchasesStore } from '@/stores/purchases/purchases.store'

export function purchases() {
  const store = usePurchasesStore()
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
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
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
    pageSize,
    totalItems,
    totalPages,
    fetchPurchases: store.fetchPurchases,
    createPurchase: store.createPurchase,
    updatePurchaseStatus: store.updatePurchaseStatus,
    createPurchasePayment: store.createPurchasePayment,
    selectPurchase: store.selectPurchase,
    loadPurchase: store.loadPurchase,
    setSearchTerm: store.setSearchTerm,
    setStatusFilter: store.setStatusFilter,
    setPaymentStatusFilter: store.setPaymentStatusFilter,
    setSupplierFilter: store.setSupplierFilter,
    setDateRangeFilter: store.setDateRangeFilter,
    setTotalFilter: store.setTotalFilter,
    clearAdvancedFilters: store.clearAdvancedFilters,
    setPage: store.setPage,
  }
}
