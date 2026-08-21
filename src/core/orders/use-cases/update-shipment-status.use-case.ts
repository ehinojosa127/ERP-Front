import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateShipmentStatusCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import type { UpdateShipmentStatusPort } from '@/core/orders/ports/orders.ports'

export class UpdateShipmentStatusUseCase
  extends SingletonBase
  implements UpdateShipmentStatusPort
{
  async execute(command: UpdateShipmentStatusCommand): Promise<Order> {
    const response = await httpAdapter.put<ApiEnvelope<OrderResponse>>(
      API_ENDPOINTS.ORDERS.SHIPMENT_STATUS(command.orderId),
      { status: command.status },
    )

    return toOrder(response.data)
  }
}
