import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetOrdersQuery } from '@/core/orders/entities/query/order.queries'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import type { GetOrdersPort } from '@/core/orders/ports/orders.ports'

type OrdersListResponse = OrderResponse[] | LaravelPaginator<OrderResponse>

export class GetOrdersUseCase extends SingletonBase implements GetOrdersPort {
  async execute(query: GetOrdersQuery): Promise<PaginatedResult<Order>> {
    const response = await httpAdapter.get<ApiEnvelope<OrdersListResponse>>(
      API_ENDPOINTS.ORDERS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
          customer_id: query.customerId,
          status: query.status,
          payment_status: query.paymentStatus,
          date_from: query.dateFrom,
          date_to: query.dateTo,
          min_total: query.minTotal,
          max_total: query.maxTotal,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toOrder),
    }
  }
}
