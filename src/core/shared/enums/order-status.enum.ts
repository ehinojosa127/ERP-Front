export const ORDER_STATUS = {
  REGISTERED: 'REGISTERED',
  PREPARING: 'PREPARING',
  SHIPPED: 'SHIPPED',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [ORDER_STATUS.REGISTERED]: 'Registrado',
  [ORDER_STATUS.PREPARING]: 'En preparación',
  [ORDER_STATUS.SHIPPED]: 'Enviado',
  [ORDER_STATUS.CLOSED]: 'Cerrado',
  [ORDER_STATUS.CANCELLED]: 'Cancelado',
}

export const ORDER_STATUS_BADGE: Record<
  OrderStatus,
  'info' | 'warning' | 'success' | 'default' | 'danger'
> = {
  [ORDER_STATUS.REGISTERED]: 'info',
  [ORDER_STATUS.PREPARING]: 'warning',
  [ORDER_STATUS.SHIPPED]: 'success',
  [ORDER_STATUS.CLOSED]: 'default',
  [ORDER_STATUS.CANCELLED]: 'danger',
}

export const ORDER_STATUS_FLOW: readonly OrderStatus[] = [
  ORDER_STATUS.REGISTERED,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.CLOSED,
]

export const ORDER_STATUS_FILTER_ALL = 'all'

export type OrderStatusFilter =
  | typeof ORDER_STATUS_FILTER_ALL
  | OrderStatus

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  const transitions: Record<OrderStatus, readonly OrderStatus[]> = {
    [ORDER_STATUS.REGISTERED]: [ORDER_STATUS.PREPARING, ORDER_STATUS.CANCELLED],
    [ORDER_STATUS.PREPARING]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
    [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.CLOSED, ORDER_STATUS.CANCELLED],
    [ORDER_STATUS.CLOSED]: [],
    [ORDER_STATUS.CANCELLED]: [],
  }

  return transitions[from].includes(to)
}

export function isOrderEditable(status: OrderStatus): boolean {
  return status === ORDER_STATUS.REGISTERED || status === ORDER_STATUS.PREPARING
}

export function isOrderCancellable(status: OrderStatus): boolean {
  return canTransitionOrderStatus(status, ORDER_STATUS.CANCELLED)
}
