import { storeToRefs } from 'pinia'
import { useUsersStore } from '@/stores/users/users.store'

export function users() {
  const store = useUsersStore()
  const {
    users: items,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    users: items,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchUsers: store.fetchUsers,
    createUser: store.createUser,
    updateUser: store.updateUser,
    deleteUser: store.deleteUser,
    setSearchTerm: store.setSearchTerm,
    setPage: store.setPage,
  }
}
