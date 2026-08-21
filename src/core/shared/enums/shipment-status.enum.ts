export const SHIPMENT_STATUS = {
  SHIPPED: 'SHIPPED',
  IN_TRANSIT: 'IN_TRANSIT',
  AT_DESTINATION: 'AT_DESTINATION',
  DELIVERED: 'DELIVERED',
} as const

export type ShipmentStatus =
  (typeof SHIPMENT_STATUS)[keyof typeof SHIPMENT_STATUS]

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  [SHIPMENT_STATUS.SHIPPED]: 'Enviado',
  [SHIPMENT_STATUS.IN_TRANSIT]: 'En tránsito',
  [SHIPMENT_STATUS.AT_DESTINATION]: 'En destino',
  [SHIPMENT_STATUS.DELIVERED]: 'Entregado',
}

export const SHIPMENT_STATUS_BADGE: Record<
  ShipmentStatus,
  'info' | 'warning' | 'success' | 'default'
> = {
  [SHIPMENT_STATUS.SHIPPED]: 'info',
  [SHIPMENT_STATUS.IN_TRANSIT]: 'warning',
  [SHIPMENT_STATUS.AT_DESTINATION]: 'warning',
  [SHIPMENT_STATUS.DELIVERED]: 'success',
}

export const SHIPMENT_STATUS_FLOW: readonly ShipmentStatus[] = [
  SHIPMENT_STATUS.SHIPPED,
  SHIPMENT_STATUS.IN_TRANSIT,
  SHIPMENT_STATUS.AT_DESTINATION,
  SHIPMENT_STATUS.DELIVERED,
]

export function canTransitionShipmentStatus(
  from: ShipmentStatus,
  to: ShipmentStatus,
): boolean {
  const transitions: Record<ShipmentStatus, readonly ShipmentStatus[]> = {
    [SHIPMENT_STATUS.SHIPPED]: [SHIPMENT_STATUS.IN_TRANSIT],
    [SHIPMENT_STATUS.IN_TRANSIT]: [SHIPMENT_STATUS.AT_DESTINATION],
    [SHIPMENT_STATUS.AT_DESTINATION]: [SHIPMENT_STATUS.DELIVERED],
    [SHIPMENT_STATUS.DELIVERED]: [],
  }

  return transitions[from].includes(to)
}

export function nextShipmentStatus(
  current: ShipmentStatus,
): ShipmentStatus | null {
  const transitions: Record<ShipmentStatus, ShipmentStatus | null> = {
    [SHIPMENT_STATUS.SHIPPED]: SHIPMENT_STATUS.IN_TRANSIT,
    [SHIPMENT_STATUS.IN_TRANSIT]: SHIPMENT_STATUS.AT_DESTINATION,
    [SHIPMENT_STATUS.AT_DESTINATION]: SHIPMENT_STATUS.DELIVERED,
    [SHIPMENT_STATUS.DELIVERED]: null,
  }

  return transitions[current]
}
