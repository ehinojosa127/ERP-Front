import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateUserCommand } from '@/core/users/entities/command/user.commands'
import type { CreateUserPort } from '@/core/users/ports/users.ports'

/**
 * `POST /auth/register` es hoy el único endpoint real de alta de usuarios y
 * responde con los tokens del usuario recién creado. Se descartan a propósito:
 * este caso de uso NO toca `tokenStorage` ni el store de auth, porque hacerlo
 * secuestraría la sesión del administrador que está creando la cuenta.
 */
export class CreateUserUseCase extends SingletonBase implements CreateUserPort {
  async execute(command: CreateUserCommand): Promise<void> {
    await httpAdapter.post<ApiEnvelope<unknown>>(API_ENDPOINTS.AUTH.REGISTER, {
      username: command.username,
      email: command.email,
      password: command.password,
      password_confirmation: command.passwordConfirmation,
      role_id: command.roleId,
    })
  }
}
