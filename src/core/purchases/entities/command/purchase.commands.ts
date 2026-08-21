import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'
import type { PurchaseStatus } from '@/core/shared/enums/purchase-status.enum'

export interface PurchaseDetailInput {
  productId: number
  quantity: number
  unitCost: number
}

export interface CreatePurchaseCommand {
  supplierId: number
  purchaseDate: string
  observations: string | null
  details: PurchaseDetailInput[]
  documentType?: string | null
  documentSeries?: string | null
  documentNumber?: string | null
  documentIssueDate?: string | null
  documentAmount?: number | null
  documentObservations?: string | null
  documentFile?: File | null
}

export interface UpdatePurchaseStatusCommand {
  id: number
  status: PurchaseStatus
  movementDate?: string
}

export interface CreatePurchasePaymentCommand {
  purchaseId: number
  amount: number
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber?: string | null
  receiptFile?: File | null
}

export interface GetPurchasePaymentsCommand {
  purchaseId: number
  page?: number
  perPage?: number
}
