import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateOrderStatusCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import type { UpdateOrderStatusPort } from '@/core/orders/ports/orders.ports'

export class UpdateOrderStatusUseCase
  extends SingletonBase
  implements UpdateOrderStatusPort
{
  async execute(command: UpdateOrderStatusCommand): Promise<Order> {
    const body: Record<string, unknown> = { status: command.status }

    if (command.shipment) {
      body.shipment = {
        agency: command.shipment.agency,
        shipment_date: command.shipment.shipmentDate,
        delivery_date: command.shipment.deliveryDate,
        shipping_key: command.shipment.shippingKey,
        destination: command.shipment.destination,
        agency_destination: command.shipment.agencyDestination,
      }
    }

    const response = await httpAdapter.post<ApiEnvelope<OrderResponse>>(
      API_ENDPOINTS.ORDERS.STATUS(command.id),
      body,
    )

    return toOrder(response.data)
  }
}
