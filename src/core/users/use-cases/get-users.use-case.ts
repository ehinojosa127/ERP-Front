import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetUsersQuery } from '@/core/users/entities/query/user.queries'
import {
  toUser,
  type User,
  type UserResponse,
} from '@/core/users/entities/view/user.view'
import type { GetUsersPort } from '@/core/users/ports/users.ports'

type GetUsersResponse = UserResponse[] | LaravelPaginator<UserResponse>

export class GetUsersUseCase extends SingletonBase implements GetUsersPort {
  async execute(query: GetUsersQuery): Promise<PaginatedResult<User>> {
    const response = await httpAdapter.get<ApiEnvelope<GetUsersResponse>>(
      API_ENDPOINTS.USERS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
        },
      },
    )

    const result = toPaginatedResult(response.data)

    return { ...result, items: result.items.map(toUser) }
  }
}
