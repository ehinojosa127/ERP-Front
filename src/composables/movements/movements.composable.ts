import { storeToRefs } from 'pinia'
import { useMovementsStore } from '@/stores/movements/movements.store'

export function movements() {
  const store = useMovementsStore()
  const {
    movements: items,
    typeFilter,
    dateFromFilter,
    dateToFilter,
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
    movements: items,
    typeFilter,
    dateFromFilter,
    dateToFilter,
    hasAdvancedFilters,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchMovements: store.fetchMovements,
    setSearchTerm: store.setSearchTerm,
    setTypeFilter: store.setTypeFilter,
    setDateRangeFilter: store.setDateRangeFilter,
    clearAdvancedFilters: store.clearAdvancedFilters,
    setPage: store.setPage,
  }
}
