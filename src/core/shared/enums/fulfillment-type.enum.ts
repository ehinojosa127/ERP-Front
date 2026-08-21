export const FULFILLMENT_TYPE = {
  STOCK: 'STOCK',
  SUPPLIER: 'SUPPLIER',
} as const

export type FulfillmentType =
  (typeof FULFILLMENT_TYPE)[keyof typeof FULFILLMENT_TYPE]

export const FULFILLMENT_TYPE_LABELS: Record<FulfillmentType, string> = {
  [FULFILLMENT_TYPE.STOCK]: 'Desde inventario',
  [FULFILLMENT_TYPE.SUPPLIER]: 'Desde proveedor',
}

export const SHIPPING_AGENCIES = ['Shalom', 'Tarapoto Courier'] as const
