import { defineStore } from 'pinia'
import type {
  CreateUserCommand,
  DeleteUserCommand,
  UpdateUserCommand,
} from '@/core/users/entities/command/user.commands'
import type { User } from '@/core/users/entities/view/user.view'
import { UsersService } from '@/core/users/services/users.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useUsersStore = defineStore('users', () => {
  const usersService = UsersService.getInstance()

  // El backend hace eager loading del rol, así que no hay que resolver el
  // nombre contra ningún catálogo.
  const list = createPaginatedList<User>((params) =>
    usersService.getUsers({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
    }),
  )

  /** Las mutaciones propagan el `ApiError` para pintar errores de campo. */
  async function createUser(command: CreateUserCommand): Promise<void> {
    try {
      await usersService.createUser(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function updateUser(command: UpdateUserCommand): Promise<void> {
    try {
      await usersService.updateUser(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function deleteUser(command: DeleteUserCommand): Promise<void> {
    try {
      await usersService.deleteUser(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  return {
    users: list.items,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchUsers: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    createUser,
    updateUser,
    deleteUser,
  }
})
