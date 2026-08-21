import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetCategoryQuery } from '@/core/categories/entities/query/category.queries'
import {
  toCategory,
  type Category,
  type CategoryResponse,
} from '@/core/categories/entities/view/category.view'
import type { GetCategoryPort } from '@/core/categories/ports/categories.ports'

export class GetCategoryUseCase
  extends SingletonBase
  implements GetCategoryPort
{
  async execute(query: GetCategoryQuery): Promise<Category> {
    const response = await httpAdapter.get<ApiEnvelope<CategoryResponse>>(
      API_ENDPOINTS.CATEGORIES.BY_ID(query.id),
    )

    return toCategory(response.data)
  }
}
