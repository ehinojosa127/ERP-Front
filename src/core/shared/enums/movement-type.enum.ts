/** Tipos de movimiento de inventario. Coincide con el backend. */
export const MOVEMENT_TYPE = {
  OUT: 0,
  IN: 1,
} as const

export type MovementType = (typeof MOVEMENT_TYPE)[keyof typeof MOVEMENT_TYPE]

export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  [MOVEMENT_TYPE.IN]: 'Entrada',
  [MOVEMENT_TYPE.OUT]: 'Salida',
}

/** Variantes de `VBadge` para distinguir entradas y salidas. */
export const MOVEMENT_TYPE_BADGE: Record<MovementType, 'success' | 'danger'> = {
  [MOVEMENT_TYPE.IN]: 'success',
  [MOVEMENT_TYPE.OUT]: 'danger',
}

export const MOVEMENT_TYPE_FILTER_ALL = 'all'

export type MovementTypeFilter =
  | typeof MOVEMENT_TYPE_FILTER_ALL
  | `${MovementType}`
