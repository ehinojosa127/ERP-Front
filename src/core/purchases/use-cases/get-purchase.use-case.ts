import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetPurchaseQuery } from '@/core/purchases/entities/query/purchase.queries'
import {
  toPurchase,
  type Purchase,
  type PurchaseResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { GetPurchasePort } from '@/core/purchases/ports/purchases.ports'

export class GetPurchaseUseCase extends SingletonBase implements GetPurchasePort {
  async execute(query: GetPurchaseQuery): Promise<Purchase> {
    const response = await httpAdapter.get<ApiEnvelope<PurchaseResponse>>(
      API_ENDPOINTS.PURCHASES.BY_ID(query.id),
    )

    return toPurchase(response.data)
  }
}
