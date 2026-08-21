export const PAYMENT_METHOD = {
  YAPE: 1,
  PLIN: 2,
  CASH: 3,
  BANK_TRANSFER: 4,
  CARD: 5,
  OTHER: 6,
} as const

export type PaymentMethod =
  (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PAYMENT_METHOD.YAPE]: 'Yape',
  [PAYMENT_METHOD.PLIN]: 'Plin',
  [PAYMENT_METHOD.CASH]: 'Efectivo',
  [PAYMENT_METHOD.BANK_TRANSFER]: 'Transferencia bancaria',
  [PAYMENT_METHOD.CARD]: 'Tarjeta de crédito/débito',
  [PAYMENT_METHOD.OTHER]: 'Otros',
}

export const PAYMENT_METHOD_OPTIONS = Object.values(PAYMENT_METHOD).map(
  (value) => ({
    label: PAYMENT_METHOD_LABELS[value],
    value,
  }),
)
