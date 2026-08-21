import type { PaymentStatus } from '@/core/shared/enums/payment-status.enum'
import type { OrderStatus } from '@/core/shared/enums/order-status.enum'

export interface GetOrdersQuery {
  search?: string
  page?: number
  perPage?: number
  customerId?: number
  status?: OrderStatus
  paymentStatus?: PaymentStatus
  dateFrom?: string
  dateTo?: string
  minTotal?: number
  maxTotal?: number
}

export interface GetOrderQuery {
  id: number
}
