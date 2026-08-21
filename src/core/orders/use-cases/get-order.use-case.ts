import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetOrderQuery } from '@/core/orders/entities/query/order.queries'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import type { GetOrderPort } from '@/core/orders/ports/orders.ports'

export class GetOrderUseCase extends SingletonBase implements GetOrderPort {
  async execute(query: GetOrderQuery): Promise<Order> {
    const response = await httpAdapter.get<ApiEnvelope<OrderResponse>>(
      API_ENDPOINTS.ORDERS.BY_ID(query.id),
    )

    return toOrder(response.data)
  }
}
