import type { GetRolesQuery } from '@/core/roles/entities/query/role.queries'
import {
  toRole,
  type Role,
  type RoleResponse,
} from '@/core/roles/entities/view/role.view'
import type { GetRolesPort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'

type GetRolesResponse = RoleResponse[] | LaravelPaginator<RoleResponse>

export class GetRolesUseCase extends SingletonBase implements GetRolesPort {
  async execute(query: GetRolesQuery): Promise<PaginatedResult<Role>> {
    const response = await httpAdapter.get<ApiEnvelope<GetRolesResponse>>(
      API_ENDPOINTS.ROLES.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
        },
      },
    )

    const result = toPaginatedResult(response.data)

    return { ...result, items: result.items.map(toRole) }
  }
}
