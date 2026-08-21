import {
  toRole,
  type Role,
  type RoleResponse,
} from '@/core/roles/entities/view/role.view'
import type { GetRolePort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class GetRoleUseCase extends SingletonBase implements GetRolePort {
  async execute(roleId: number): Promise<Role> {
    const response = await httpAdapter.get<ApiEnvelope<RoleResponse>>(
      API_ENDPOINTS.ROLES.BY_ID(roleId),
    )

    return toRole(response.data)
  }
}
