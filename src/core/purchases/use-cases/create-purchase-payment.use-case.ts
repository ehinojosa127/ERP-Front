import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreatePurchasePaymentCommand } from '@/core/purchases/entities/command/purchase.commands'
import {
  toPurchasePayment,
  type PurchasePayment,
  type PurchasePaymentResponse,
} from '@/core/purchases/entities/view/purchase.view'
import type { CreatePurchasePaymentPort } from '@/core/purchases/ports/purchases.ports'
import { buildPaymentFormData } from '@/core/shared/utils/payment-form.util'

export class CreatePurchasePaymentUseCase
  extends SingletonBase
  implements CreatePurchasePaymentPort
{
  async execute(
    command: CreatePurchasePaymentCommand,
  ): Promise<PurchasePayment> {
    const formData = buildPaymentFormData({
      amount: command.amount,
      paymentMethod: command.paymentMethod,
      paymentDate: command.paymentDate,
      operationNumber: command.operationNumber ?? null,
      receiptFile: command.receiptFile ?? null,
    })

    const response = await httpAdapter.post<
      ApiEnvelope<PurchasePaymentResponse>
    >(API_ENDPOINTS.PURCHASES.PAYMENTS(command.purchaseId), formData)

    return toPurchasePayment(response.data)
  }
}
