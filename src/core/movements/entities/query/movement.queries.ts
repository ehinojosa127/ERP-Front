import type { MovementReferenceType } from '@/core/shared/enums/movement-reference-type.enum'
import type { MovementType } from '@/core/shared/enums/movement-type.enum'

export interface GetMovementsQuery {
  search?: string
  page?: number
  perPage?: number
  productId?: number
  type?: MovementType
  referenceType?: MovementReferenceType
  referenceId?: number
  dateFrom?: string
  dateTo?: string
}

export interface GetMovementQuery {
  id: number
}
