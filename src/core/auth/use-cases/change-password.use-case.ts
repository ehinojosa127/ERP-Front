import type { ChangePasswordCommand } from '@/core/auth/entities/command/auth.commands'
import type { ChangePasswordPort } from '@/core/auth/ports/profile.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class ChangePasswordUseCase
  extends SingletonBase
  implements ChangePasswordPort
{
  async execute(command: ChangePasswordCommand): Promise<void> {
    await httpAdapter.put<ApiEnvelope<null>>(API_ENDPOINTS.PROFILE.PASSWORD, {
      current_password: command.currentPassword,
      password: command.password,
      password_confirmation: command.passwordConfirmation,
    })
  }
}
