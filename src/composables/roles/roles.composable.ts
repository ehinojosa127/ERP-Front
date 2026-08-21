import { storeToRefs } from 'pinia'
import { useRolesStore } from '@/stores/roles/roles.store'

export function roles() {
  const store = useRolesStore()
  const {
    roles: items,
    permissions: permissionCatalog,
    permissionsStatus,
    roleOptions,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
  } = storeToRefs(store)

  return {
    roles: items,
    permissionCatalog,
    permissionsStatus,
    roleOptions,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    fetchRoles: store.fetchRoles,
    fetchPermissions: store.fetchPermissions,
    ensureRoleCatalogLoaded: store.ensureRoleCatalogLoaded,
    createRole: store.createRole,
    updateRole: store.updateRole,
    deleteRole: store.deleteRole,
    assignPermissions: store.assignPermissions,
    setSearchTerm: store.setSearchTerm,
    setPage: store.setPage,
  }
}
