import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdatePurchaseStatusCommand } from '@/core/purchases/entities/command/purchase.commands'
import {
  toPurchase,
  type Purchase,
  type PurchaseResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { UpdatePurchaseStatusPort } from '@/core/purchases/ports/purchases.ports'

export class UpdatePurchaseStatusUseCase
  extends SingletonBase
  implements UpdatePurchaseStatusPort
{
  async execute(command: UpdatePurchaseStatusCommand): Promise<Purchase> {
    const response = await httpAdapter.patch<ApiEnvelope<PurchaseResponse>>(
      API_ENDPOINTS.PURCHASES.STATUS(command.id),
      {
        status: command.status,
        movement_date: command.movementDate,
      },
    )

    return toPurchase(response.data)
  }
}
