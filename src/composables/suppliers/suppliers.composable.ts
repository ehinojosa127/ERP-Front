import { storeToRefs } from 'pinia'
import { useSuppliersStore } from '@/stores/suppliers/suppliers.store'

export function suppliers() {
  const store = useSuppliersStore()
  const {
    suppliers: items,
    selectedSupplier,
    kindFilter,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    suppliers: items,
    selectedSupplier,
    kindFilter,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchSuppliers: store.fetchSuppliers,
    createSupplier: store.createSupplier,
    updateSupplier: store.updateSupplier,
    deleteSupplier: store.deleteSupplier,
    selectSupplier: store.selectSupplier,
    setSearchTerm: store.setSearchTerm,
    setKindFilter: store.setKindFilter,
    setPage: store.setPage,
  }
}
