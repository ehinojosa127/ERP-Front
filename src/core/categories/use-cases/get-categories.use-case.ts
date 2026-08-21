import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetCategoriesQuery } from '@/core/categories/entities/query/category.queries'
import {
  toCategory,
  type Category,
  type CategoryResponse,
} from '@/core/categories/entities/view/category.view'
import type { GetCategoriesPort } from '@/core/categories/ports/categories.ports'

type CategoriesListResponse =
  | CategoryResponse[]
  | LaravelPaginator<CategoryResponse>

export class GetCategoriesUseCase
  extends SingletonBase
  implements GetCategoriesPort
{
  async execute(query: GetCategoriesQuery): Promise<PaginatedResult<Category>> {
    const response = await httpAdapter.get<ApiEnvelope<CategoriesListResponse>>(
      API_ENDPOINTS.CATEGORIES.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toCategory),
    }
  }
}
