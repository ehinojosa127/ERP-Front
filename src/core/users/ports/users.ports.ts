import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateUserCommand,
  DeleteUserCommand,
  UpdateUserCommand,
} from '@/core/users/entities/command/user.commands'
import type { GetUsersQuery } from '@/core/users/entities/query/user.queries'
import type { User } from '@/core/users/entities/view/user.view'

export interface GetUsersPort {
  execute(query: GetUsersQuery): Promise<PaginatedResult<User>>
}

export interface GetUserPort {
  execute(userId: number): Promise<User>
}

/**
 * El alta se resuelve contra `POST /auth/register`, que responde con tokens del
 * usuario creado. Esos tokens se descartan, por eso el puerto no devuelve nada.
 */
export interface CreateUserPort {
  execute(command: CreateUserCommand): Promise<void>
}

export interface UpdateUserPort {
  execute(command: UpdateUserCommand): Promise<User>
}

export interface DeleteUserPort {
  execute(command: DeleteUserCommand): Promise<void>
}
