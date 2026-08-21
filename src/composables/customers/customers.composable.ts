import { storeToRefs } from 'pinia'
import { useCustomersStore } from '@/stores/customers/customers.store'

export function customers() {
  const store = useCustomersStore()
  const {
    customers: items,
    selectedCustomer,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    customers: items,
    selectedCustomer,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchCustomers: store.fetchCustomers,
    createCustomer: store.createCustomer,
    updateCustomer: store.updateCustomer,
    deleteCustomer: store.deleteCustomer,
    selectCustomer: store.selectCustomer,
    setSearchTerm: store.setSearchTerm,
    setPage: store.setPage,
  }
}
