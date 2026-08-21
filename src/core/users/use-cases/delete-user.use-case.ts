import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { DeleteUserCommand } from '@/core/users/entities/command/user.commands'
import type { DeleteUserPort } from '@/core/users/ports/users.ports'

export class DeleteUserUseCase extends SingletonBase implements DeleteUserPort {
  async execute(command: DeleteUserCommand): Promise<void> {
    await httpAdapter.delete<ApiEnvelope<null>>(
      API_ENDPOINTS.USERS.BY_ID(command.id),
    )
  }
}
