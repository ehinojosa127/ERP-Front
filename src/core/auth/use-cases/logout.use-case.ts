import type { LogoutCommand } from '@/core/auth/entities/command/auth.commands'
import type { LogoutPort } from '@/core/auth/ports/auth.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'

export class LogoutUseCase extends SingletonBase implements LogoutPort {
  async execute(command: LogoutCommand): Promise<void> {
    await httpAdapter.post<unknown>(API_ENDPOINTS.AUTH.LOGOUT, {
      refresh_token: command.refreshToken,
    })
  }
}
