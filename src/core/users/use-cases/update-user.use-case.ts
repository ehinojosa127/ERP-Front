import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateUserCommand } from '@/core/users/entities/command/user.commands'
import {
  toUser,
  type User,
  type UserResponse,
} from '@/core/users/entities/view/user.view'
import type { UpdateUserPort } from '@/core/users/ports/users.ports'

interface UpdateUserPayload {
  username: string
  email: string
  role_id: number
  password?: string
  password_confirmation?: string
}

export class UpdateUserUseCase extends SingletonBase implements UpdateUserPort {
  async execute(command: UpdateUserCommand): Promise<User> {
    const payload: UpdateUserPayload = {
      username: command.username,
      email: command.email,
      role_id: command.roleId,
    }

    // Sin contraseña en el comando el backend debe conservar la actual.
    if (command.password) {
      payload.password = command.password
      payload.password_confirmation = command.passwordConfirmation
    }

    const response = await httpAdapter.put<ApiEnvelope<UserResponse>>(
      API_ENDPOINTS.USERS.BY_ID(command.id),
      payload,
    )

    return toUser(response.data)
  }
}
