import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'

export interface RegisterPaymentPayload {
  amount: number
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber: string | null
  receiptFile: File | null
}
