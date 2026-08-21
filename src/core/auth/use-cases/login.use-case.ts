import type { LoginCommand } from '@/core/auth/entities/command/auth.commands'
import {
  toAuthSession,
  type AuthSession,
  type AuthSessionResponse,
} from '@/core/auth/entities/view/auth-user.view'
import type { LoginPort } from '@/core/auth/ports/auth.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class LoginUseCase extends SingletonBase implements LoginPort {
  async execute(command: LoginCommand): Promise<AuthSession> {
    const response = await httpAdapter.post<ApiEnvelope<AuthSessionResponse>>(
      API_ENDPOINTS.AUTH.LOGIN,
      {
        email: command.email,
        password: command.password,
      },
    )

    return toAuthSession(response.data)
  }
}
