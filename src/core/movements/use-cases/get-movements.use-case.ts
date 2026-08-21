import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetMovementsQuery } from '@/core/movements/entities/query/movement.queries'
import {
  toMovement,
  type Movement,
  type MovementResponse,
} from '@/core/movements/entities/view/movement.view'
import type { GetMovementsPort } from '@/core/movements/ports/movements.ports'

type MovementsListResponse =
  | MovementResponse[]
  | LaravelPaginator<MovementResponse>

export class GetMovementsUseCase
  extends SingletonBase
  implements GetMovementsPort
{
  async execute(query: GetMovementsQuery): Promise<PaginatedResult<Movement>> {
    const response = await httpAdapter.get<ApiEnvelope<MovementsListResponse>>(
      API_ENDPOINTS.MOVEMENTS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
          product_id: query.productId,
          type: query.type,
          reference_type: query.referenceType,
          reference_id: query.referenceId,
          date_from: query.dateFrom,
          date_to: query.dateTo,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toMovement),
    }
  }
}
