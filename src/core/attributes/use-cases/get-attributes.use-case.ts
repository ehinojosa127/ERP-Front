import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetAttributesQuery } from '@/core/attributes/entities/query/attribute.queries'
import {
  toAttribute,
  type AttributeResponse,
  type InventoryAttribute,
} from '@/core/attributes/entities/view/attribute.view'
import type { GetAttributesPort } from '@/core/attributes/ports/attributes.ports'

type AttributesListResponse =
  | AttributeResponse[]
  | LaravelPaginator<AttributeResponse>

export class GetAttributesUseCase
  extends SingletonBase
  implements GetAttributesPort
{
  async execute(
    query: GetAttributesQuery,
  ): Promise<PaginatedResult<InventoryAttribute>> {
    const response = await httpAdapter.get<ApiEnvelope<AttributesListResponse>>(
      API_ENDPOINTS.ATTRIBUTES.BASE,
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
      items: paginated.items.map(toAttribute),
    }
  }
}
