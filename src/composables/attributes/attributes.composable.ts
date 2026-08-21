import { storeToRefs } from 'pinia'
import { useAttributesStore } from '@/stores/attributes/attributes.store'

export function attributes() {
  const store = useAttributesStore()
  const {
    attributes: items,
    selectedAttribute,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    attributes: items,
    selectedAttribute,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchAttributes: store.fetchAttributes,
    createAttribute: store.createAttribute,
    updateAttribute: store.updateAttribute,
    deleteAttribute: store.deleteAttribute,
    selectAttribute: store.selectAttribute,
    setSearchTerm: store.setSearchTerm,
    setPage: store.setPage,
  }
}
