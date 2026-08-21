import type { DeleteRoleCommand } from '@/core/roles/entities/command/role.commands'
import type { DeleteRolePort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class DeleteRoleUseCase extends SingletonBase implements DeleteRolePort {
  async execute(command: DeleteRoleCommand): Promise<void> {
    await httpAdapter.delete<ApiEnvelope<null>>(
      API_ENDPOINTS.ROLES.BY_ID(command.id),
    )
  }
}
