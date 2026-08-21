import type { PaymentStatus } from '@/core/shared/enums/payment-status.enum'
import type { PurchaseStatus } from '@/core/shared/enums/purchase-status.enum'

export interface GetPurchasesQuery {
  search?: string
  page?: number
  perPage?: number
  supplierId?: number
  status?: PurchaseStatus
  paymentStatus?: PaymentStatus
  purchaseDate?: string
  dateFrom?: string
  dateTo?: string
  minTotal?: number
  maxTotal?: number
}

export interface GetPurchaseQuery {
  id: number
}
