import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateOrderPaymentCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrderPayment,
  type OrderPayment,
  type OrderPaymentResponse,
} from '@/core/orders/entities/view/order.view'
import type { CreateOrderPaymentPort } from '@/core/orders/ports/orders.ports'
import { buildPaymentFormData } from '@/core/shared/utils/payment-form.util'

export class CreateOrderPaymentUseCase
  extends SingletonBase
  implements CreateOrderPaymentPort
{
  async execute(command: CreateOrderPaymentCommand): Promise<OrderPayment> {
    const formData = buildPaymentFormData({
      amount: command.amount,
      paymentMethod: command.paymentMethod,
      paymentDate: command.paymentDate,
      operationNumber: command.operationNumber ?? null,
      receiptFile: command.receiptFile ?? null,
    })

    const response = await httpAdapter.post<ApiEnvelope<OrderPaymentResponse>>(
      API_ENDPOINTS.ORDERS.PAYMENTS(command.orderId),
      formData,
    )

    return toOrderPayment(response.data)
  }
}
