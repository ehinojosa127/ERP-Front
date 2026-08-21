import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateUserCommand,
  DeleteUserCommand,
  UpdateUserCommand,
} from '@/core/users/entities/command/user.commands'
import type { GetUsersQuery } from '@/core/users/entities/query/user.queries'
import type { User } from '@/core/users/entities/view/user.view'
import type {
  CreateUserPort,
  DeleteUserPort,
  GetUserPort,
  GetUsersPort,
  UpdateUserPort,
} from '@/core/users/ports/users.ports'
import { CreateUserUseCase } from '@/core/users/use-cases/create-user.use-case'
import { DeleteUserUseCase } from '@/core/users/use-cases/delete-user.use-case'
import { GetUserUseCase } from '@/core/users/use-cases/get-user.use-case'
import { GetUsersUseCase } from '@/core/users/use-cases/get-users.use-case'
import { UpdateUserUseCase } from '@/core/users/use-cases/update-user.use-case'

export class UsersService extends SingletonBase {
  private readonly getUsersUseCase: GetUsersPort = GetUsersUseCase.getInstance()
  private readonly getUserUseCase: GetUserPort = GetUserUseCase.getInstance()
  private readonly createUserUseCase: CreateUserPort =
    CreateUserUseCase.getInstance()

  private readonly updateUserUseCase: UpdateUserPort =
    UpdateUserUseCase.getInstance()

  private readonly deleteUserUseCase: DeleteUserPort =
    DeleteUserUseCase.getInstance()

  getUsers(query: GetUsersQuery): Promise<PaginatedResult<User>> {
    return this.getUsersUseCase.execute(query)
  }

  getUser(userId: number): Promise<User> {
    return this.getUserUseCase.execute(userId)
  }

  createUser(command: CreateUserCommand): Promise<void> {
    return this.createUserUseCase.execute(command)
  }

  updateUser(command: UpdateUserCommand): Promise<User> {
    return this.updateUserUseCase.execute(command)
  }

  deleteUser(command: DeleteUserCommand): Promise<void> {
    return this.deleteUserUseCase.execute(command)
  }
}
