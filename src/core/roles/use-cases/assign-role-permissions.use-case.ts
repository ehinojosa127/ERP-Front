import type { AssignRolePermissionsCommand } from '@/core/roles/entities/command/role.commands'
import type { AssignRolePermissionsPort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class AssignRolePermissionsUseCase
  extends SingletonBase
  implements AssignRolePermissionsPort
{
  async execute(command: AssignRolePermissionsCommand): Promise<void> {
    await httpAdapter.put<ApiEnvelope<unknown>>(
      API_ENDPOINTS.ROLES.PERMISSIONS(command.roleId),
      { permission_ids: command.permissionIds },
    )
  }
}
