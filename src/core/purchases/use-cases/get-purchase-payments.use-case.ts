import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetPurchasePaymentsCommand } from '@/core/purchases/entities/command/purchase.commands'
import {
  toPurchasePayment,
  type PurchasePayment,
  type PurchasePaymentResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { GetPurchasePaymentsPort } from '@/core/purchases/ports/purchases.ports'

type PaymentsListResponse =
  | PurchasePaymentResponse[]
  | LaravelPaginator<PurchasePaymentResponse>

export class GetPurchasePaymentsUseCase
  extends SingletonBase
  implements GetPurchasePaymentsPort
{
  async execute(
    command: GetPurchasePaymentsCommand,
  ): Promise<PaginatedResult<PurchasePayment>> {
    const response = await httpAdapter.get<ApiEnvelope<PaymentsListResponse>>(
      API_ENDPOINTS.PURCHASES.PAYMENTS(command.purchaseId),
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
      items: paginated.items.map(toPurchasePayment),
    }
  }
}
