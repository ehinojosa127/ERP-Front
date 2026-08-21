import { storeToRefs } from 'pinia'
import { useProductsStore } from '@/stores/products/products.store'

export function products() {
  const store = useProductsStore()
  const {
    products: items,
    selectedProduct,
    categoryFilter,
    minPriceFilter,
    maxPriceFilter,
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
    products: items,
    selectedProduct,
    categoryFilter,
    minPriceFilter,
    maxPriceFilter,
    hasAdvancedFilters,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchProducts: store.fetchProducts,
    createProduct: store.createProduct,
    updateProduct: store.updateProduct,
    deleteProduct: store.deleteProduct,
    selectProduct: store.selectProduct,
    setSearchTerm: store.setSearchTerm,
    setCategoryFilter: store.setCategoryFilter,
    setPriceFilter: store.setPriceFilter,
    clearAdvancedFilters: store.clearAdvancedFilters,
    setPage: store.setPage,
    refreshSelectedProduct: store.refreshSelectedProduct,
  }
}
