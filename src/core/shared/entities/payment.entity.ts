import type { PaymentMethod } from '@/core/shared/enums/payment-method.enum'

export type PaymentCondition = 'cash' | 'credit'

export interface RegisterPaymentPayload {
  amount: number
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber: string | null
  receiptFile: File | null
  concept?: string | null
  emitDocument?: boolean
  documentKind?: string | null
  series?: string | null
  paymentCondition?: PaymentCondition
}
