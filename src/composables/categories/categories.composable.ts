import { storeToRefs } from 'pinia'
import { useCategoriesStore } from '@/stores/categories/categories.store'

export function categories() {
  const store = useCategoriesStore()
  const {
    categories: items,
    selectedCategory,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    categories: items,
    selectedCategory,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchCategories: store.fetchCategories,
    createCategory: store.createCategory,
    updateCategory: store.updateCategory,
    deleteCategory: store.deleteCategory,
    selectCategory: store.selectCategory,
    setSearchTerm: store.setSearchTerm,
    setPage: store.setPage,
  }
}
