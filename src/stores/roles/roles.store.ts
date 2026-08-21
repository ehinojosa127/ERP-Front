import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import type {
  AssignRolePermissionsCommand,
  CreateRoleCommand,
  DeleteRoleCommand,
  UpdateRoleCommand,
} from '@/core/roles/entities/command/role.commands'
import type { Permission } from '@/core/roles/entities/view/permission.view'
import type { RoleOption } from '@/core/roles/entities/view/role-option.view'
import type { Role } from '@/core/roles/entities/view/role.view'
import { RolesService } from '@/core/roles/services/roles.service'
import {
  REQUEST_STATUS,
  type RequestStatus,
} from '@/core/shared/enums/request-status.enum'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useRolesStore = defineStore('roles', () => {
  const rolesService = RolesService.getInstance()

  const permissions = ref<Permission[]>([])
  const permissionsStatus = ref<RequestStatus>(REQUEST_STATUS.IDLE)
  const roleCatalog = ref<RoleOption[]>([])

  const list = createPaginatedList<Role>((params) =>
    rolesService.getRoles({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
    }),
  )

  /** Alimenta el `VSelect` de rol del módulo de usuarios. */
  const roleOptions = computed<SelectOption[]>(() =>
    roleCatalog.value.map((role) => ({ label: role.name, value: role.id })),
  )

  async function fetchPermissions(): Promise<void> {
    permissionsStatus.value = REQUEST_STATUS.LOADING

    try {
      const result = await rolesService.getPermissions()

      permissions.value = result.items
      permissionsStatus.value =
        result.items.length > 0 ? REQUEST_STATUS.SUCCESS : REQUEST_STATUS.EMPTY
    } catch (caught) {
      permissions.value = []
      list.errorMessage.value = normalizeError(caught).message
      permissionsStatus.value = REQUEST_STATUS.ERROR
    }
  }

  async function fetchRoleCatalog(): Promise<void> {
    try {
      roleCatalog.value = await rolesService.getRoleCatalog()
    } catch {
      roleCatalog.value = []
    }
  }

  /** Evita repetir la petición cuando otro módulo ya cargó el catálogo. */
  async function ensureRoleCatalogLoaded(): Promise<void> {
    if (roleCatalog.value.length > 0) {
      return
    }

    await fetchRoleCatalog()
  }

  /** Las mutaciones sí propagan el `ApiError` para pintar errores de campo. */
  async function createRole(command: CreateRoleCommand): Promise<void> {
    try {
      await rolesService.createRole(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await refreshAfterMutation()
  }

  async function updateRole(command: UpdateRoleCommand): Promise<void> {
    try {
      await rolesService.updateRole(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await refreshAfterMutation()
  }

  async function deleteRole(command: DeleteRoleCommand): Promise<void> {
    try {
      await rolesService.deleteRole(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await refreshAfterMutation()
  }

  async function assignPermissions(
    command: AssignRolePermissionsCommand,
  ): Promise<void> {
    try {
      await rolesService.assignPermissions(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  /** El catálogo también cambia cuando se crea, renombra o borra un rol. */
  async function refreshAfterMutation(): Promise<void> {
    await Promise.all([list.reload(), fetchRoleCatalog()])
  }

  return {
    roles: list.items,
    permissions,
    permissionsStatus,
    roleCatalog,
    roleOptions,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchRoles: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    fetchPermissions,
    fetchRoleCatalog,
    ensureRoleCatalogLoaded,
    createRole,
    updateRole,
    deleteRole,
    assignPermissions,
  }
})
