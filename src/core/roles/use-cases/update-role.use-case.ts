import type { UpdateRoleCommand } from '@/core/roles/entities/command/role.commands'
import {
  toRole,
  type Role,
  type RoleResponse,
} from '@/core/roles/entities/view/role.view'
import type { UpdateRolePort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class UpdateRoleUseCase extends SingletonBase implements UpdateRolePort {
  async execute(command: UpdateRoleCommand): Promise<Role> {
    const response = await httpAdapter.put<ApiEnvelope<RoleResponse>>(
      API_ENDPOINTS.ROLES.BY_ID(command.id),
      {
        name: command.name,
        description: command.description,
      },
    )

    return toRole(response.data)
  }
}
