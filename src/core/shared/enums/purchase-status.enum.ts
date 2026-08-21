export const PURCHASE_STATUS = {
  CREATED: 'CREATED',
  SHIPPED: 'SHIPPED',
  IN_WAREHOUSE: 'IN_WAREHOUSE',
} as const

export type PurchaseStatus =
  (typeof PURCHASE_STATUS)[keyof typeof PURCHASE_STATUS]

export const PURCHASE_STATUS_LABELS: Record<PurchaseStatus, string> = {
  [PURCHASE_STATUS.CREATED]: 'Creada',
  [PURCHASE_STATUS.SHIPPED]: 'Mercadería enviada',
  [PURCHASE_STATUS.IN_WAREHOUSE]: 'En almacén',
}

/** Variantes de `VBadge` para distinguir el flujo físico de la compra. */
export const PURCHASE_STATUS_BADGE: Record<
  PurchaseStatus,
  'info' | 'warning' | 'success'
> = {
  [PURCHASE_STATUS.CREATED]: 'info',
  [PURCHASE_STATUS.SHIPPED]: 'warning',
  [PURCHASE_STATUS.IN_WAREHOUSE]: 'success',
}

/** Transiciones válidas reflejadas en UX; la validación real está en backend. */
export const PURCHASE_STATUS_TRANSITIONS: Record<
  PurchaseStatus,
  readonly PurchaseStatus[]
> = {
  [PURCHASE_STATUS.CREATED]: [PURCHASE_STATUS.SHIPPED],
  [PURCHASE_STATUS.SHIPPED]: [PURCHASE_STATUS.IN_WAREHOUSE],
  [PURCHASE_STATUS.IN_WAREHOUSE]: [],
}

export const PURCHASE_STATUS_FILTER_ALL = 'all'

export type PurchaseStatusFilter =
  | typeof PURCHASE_STATUS_FILTER_ALL
  | PurchaseStatus
