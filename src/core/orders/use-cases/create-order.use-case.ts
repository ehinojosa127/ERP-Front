import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateOrderCommand } from '@/core/orders/entities/command/order.commands'
import {
  toOrder,
  type Order,
  type OrderResponse,
} from '@/core/orders/entities/view/order.view'
import { toOrderBillingInfo } from '@/core/billing/entities/view/billing.view'
import type { OrderBillingInfo } from '@/core/billing/entities/view/billing.view'
import type { CreateOrderPort } from '@/core/orders/ports/orders.ports'

function mapDetails(command: CreateOrderCommand) {
  return command.details.map((detail) => ({
    product_id: detail.productId,
    product_name: detail.productName,
    quantity: detail.quantity,
    unit_price: detail.unitPrice,
    observations: detail.observations,
    fulfillment_type: detail.fulfillmentType,
    supplier_id: detail.supplierId,
  }))
}

export interface CreateOrderResult {
  order: Order
  billing: OrderBillingInfo | null
  billingError: string | null
}

export class CreateOrderUseCase
  extends SingletonBase
  implements CreateOrderPort
{
  async execute(command: CreateOrderCommand): Promise<CreateOrderResult> {
    const body: Record<string, unknown> = {
      customer_id: command.customerId,
      order_date: command.orderDate,
      observations: command.observations,
      details: mapDetails(command),
    }

    if (command.documentKind) {
      body.document_kind = command.documentKind
    }

    const response = await httpAdapter.post<
      ApiEnvelope<OrderResponse> & {
        billing?: Record<string, unknown> | null
        billing_error?: string | null
      }
    >(API_ENDPOINTS.ORDERS.BASE, body)

    return {
      order: toOrder(response.data),
      billing: response.billing ? toOrderBillingInfo(response.billing) : null,
      billingError: response.billing_error ?? null,
    }
  }
}
