import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteOrderPaymentCommand } from '@/core/orders/entities/command/order.commands'
import type { DeleteOrderPaymentPort } from '@/core/orders/ports/orders.ports'

export class DeleteOrderPaymentUseCase
  extends SingletonBase
  implements DeleteOrderPaymentPort
{
  async execute(command: DeleteOrderPaymentCommand): Promise<void> {
    await httpAdapter.delete(
      API_ENDPOINTS.ORDERS.PAYMENT(command.orderId, command.paymentId),
    )
  }
}
