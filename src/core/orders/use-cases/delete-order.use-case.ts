import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteOrderCommand } from '@/core/orders/entities/command/order.commands'
import type { DeleteOrderPort } from '@/core/orders/ports/orders.ports'

export class DeleteOrderUseCase
  extends SingletonBase
  implements DeleteOrderPort
{
  async execute(command: DeleteOrderCommand): Promise<void> {
    await httpAdapter.delete(API_ENDPOINTS.ORDERS.BY_ID(command.id))
  }
}
