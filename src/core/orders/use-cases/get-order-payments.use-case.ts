import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetOrderPaymentsCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrderPayment,
  type OrderPayment,
  type OrderPaymentResponse,
} from '@/core/orders/entities/view/order.view'
import type { GetOrderPaymentsPort } from '@/core/orders/ports/orders.ports'

type PaymentsListResponse =
  | OrderPaymentResponse[]
  | LaravelPaginator<OrderPaymentResponse>

export class GetOrderPaymentsUseCase
  extends SingletonBase
  implements GetOrderPaymentsPort
{
  async execute(
    command: GetOrderPaymentsCommand,
  ): Promise<PaginatedResult<OrderPayment>> {
    const response = await httpAdapter.get<ApiEnvelope<PaymentsListResponse>>(
      API_ENDPOINTS.ORDERS.PAYMENTS(command.orderId),
      {
        params: {
          page: command.page,
          per_page: command.perPage,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toOrderPayment),
    }
  }
}
