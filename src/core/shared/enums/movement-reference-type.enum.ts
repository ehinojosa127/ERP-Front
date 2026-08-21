export const MOVEMENT_REFERENCE_TYPE = {
  PURCHASE: 'PURCHASE',
} as const

export type MovementReferenceType =
  (typeof MOVEMENT_REFERENCE_TYPE)[keyof typeof MOVEMENT_REFERENCE_TYPE]

export const MOVEMENT_REFERENCE_TYPE_LABELS: Record<
  MovementReferenceType,
  string
> = {
  [MOVEMENT_REFERENCE_TYPE.PURCHASE]: 'Compra',
}
