import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateOrderCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import type { UpdateOrderPort } from '@/core/orders/ports/orders.ports'

export class UpdateOrderUseCase
  extends SingletonBase
  implements UpdateOrderPort
{
  async execute(command: UpdateOrderCommand): Promise<Order> {
    const response = await httpAdapter.put<ApiEnvelope<OrderResponse>>(
      API_ENDPOINTS.ORDERS.BY_ID(command.id),
      {
        customer_id: command.customerId,
        order_date: command.orderDate,
        observations: command.observations,
        details: command.details.map((detail) => ({
          product_id: detail.productId,
          product_name: detail.productName,
          quantity: detail.quantity,
          unit_price: detail.unitPrice,
          observations: detail.observations,
          fulfillment_type: detail.fulfillmentType,
          supplier_id: detail.supplierId,
        })),
      },
    )

    return toOrder(response.data)
  }
}
