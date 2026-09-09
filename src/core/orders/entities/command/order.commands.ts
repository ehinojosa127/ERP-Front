import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'
import type { FulfillmentType } from '@/core/shared/enums/fulfillment-type.enum'
import type { OrderStatus } from '@/core/shared/enums/order-status.enum'
import type { ShipmentStatus } from '@/core/shared/enums/shipment-status.enum'

export interface OrderDetailInput {
  productId: number | null
  productName: string | null
  quantity: number
  unitPrice: number
  observations: string | null
  fulfillmentType: FulfillmentType
  supplierId: number | null
}

export interface CreateOrderCommand {
  customerId: number
  orderDate: string
  observations: string | null
  details: OrderDetailInput[]
}

export interface UpdateOrderCommand extends CreateOrderCommand {
  id: number
}

export interface OrderShipmentInput {
  agency: string
  shipmentDate: string
  deliveryDate: string | null
  shippingKey: string
  destination: string
  agencyDestination: string
  receiptFile?: File | null
}

export interface UpdateOrderStatusCommand {
  id: number
  status: OrderStatus
  shipment?: OrderShipmentInput
}

export interface CreateOrderPaymentCommand {
  orderId: number
  amount: number
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber?: string | null
  receiptFile?: File | null
  concept?: string | null
  emitDocument?: boolean
  documentKind?: string | null
  series?: string | null
  paymentCondition?: 'cash' | 'credit'
}

export interface DeleteOrderPaymentCommand {
  orderId: number
  paymentId: number
}

export interface GetOrderPaymentsCommand {
  orderId: number
  page?: number
  perPage?: number
}

export interface UpdateShipmentStatusCommand {
  orderId: number
  status: ShipmentStatus
}

export interface DeleteOrderCommand {
  id: number
}
