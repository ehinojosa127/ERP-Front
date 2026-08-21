import {
  toRoleOption,
  type RoleOption,
  type RoleOptionResponse,
} from '@/core/roles/entities/view/role-option.view'
import type { GetRoleCatalogPort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

/**
 * El listado de roles va paginado, pero los selectores necesitan el catálogo
 * completo; el backend lo expone aparte para no romper los formularios.
 */
export class GetRoleCatalogUseCase
  extends SingletonBase
  implements GetRoleCatalogPort
{
  async execute(): Promise<RoleOption[]> {
    const response = await httpAdapter.get<ApiEnvelope<RoleOptionResponse[]>>(
      API_ENDPOINTS.ROLES.CATALOG,
    )

    return response.data.map(toRoleOption)
  }
}
