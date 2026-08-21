export const PAYMENT_STATUS = {
  UNPAID: 'UNPAID',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
} as const

export type PaymentStatus =
  (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PAYMENT_STATUS.UNPAID]: 'Sin pagar',
  [PAYMENT_STATUS.PARTIALLY_PAID]: 'Pago parcial',
  [PAYMENT_STATUS.PAID]: 'Pagado',
}

/** Variantes de `VBadge` para distinguir el estado de pago. */
export const PAYMENT_STATUS_BADGE: Record<
  PaymentStatus,
  'danger' | 'warning' | 'success'
> = {
  [PAYMENT_STATUS.UNPAID]: 'danger',
  [PAYMENT_STATUS.PARTIALLY_PAID]: 'warning',
  [PAYMENT_STATUS.PAID]: 'success',
}

export const PAYMENT_STATUS_FILTER_ALL = 'all'

export type PaymentStatusFilter =
  | typeof PAYMENT_STATUS_FILTER_ALL
  | PaymentStatus
