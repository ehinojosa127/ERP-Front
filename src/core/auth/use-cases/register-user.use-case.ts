import type { RegisterUserCommand } from '@/core/auth/entities/command/auth.commands'
import {
  toAuthSession,
  type AuthSession,
  type AuthSessionResponse,
} from '@/core/auth/entities/view/auth-user.view'
import type { RegisterUserPort } from '@/core/auth/ports/auth.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

/**
 * `POST /auth/register` exige el permiso `USERS_CREATE` y devuelve un par de
 * tokens del usuario creado. Es el único endpoint de alta de usuarios que hoy
 * expone el backend.
 */
export class RegisterUserUseCase
  extends SingletonBase
  implements RegisterUserPort
{
  async execute(command: RegisterUserCommand): Promise<AuthSession> {
    const response = await httpAdapter.post<ApiEnvelope<AuthSessionResponse>>(
      API_ENDPOINTS.AUTH.REGISTER,
      {
        username: command.username,
        email: command.email,
        password: command.password,
        password_confirmation: command.passwordConfirmation,
        role_id: command.roleId,
      },
    )

    return toAuthSession(response.data)
  }
}
