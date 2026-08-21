import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetPurchasesQuery } from '@/core/purchases/entities/query/purchase.queries'
import {
  toPurchase,
  type Purchase,
  type PurchaseResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { GetPurchasesPort } from '@/core/purchases/ports/purchases.ports'

type PurchasesListResponse =
  | PurchaseResponse[]
  | LaravelPaginator<PurchaseResponse>

export class GetPurchasesUseCase
  extends SingletonBase
  implements GetPurchasesPort
{
  async execute(query: GetPurchasesQuery): Promise<PaginatedResult<Purchase>> {
    const response = await httpAdapter.get<ApiEnvelope<PurchasesListResponse>>(
      API_ENDPOINTS.PURCHASES.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
          supplier_id: query.supplierId,
          status: query.status,
          payment_status: query.paymentStatus,
          purchase_date: query.purchaseDate,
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
      items: paginated.items.map(toPurchase),
    }
  }
}
