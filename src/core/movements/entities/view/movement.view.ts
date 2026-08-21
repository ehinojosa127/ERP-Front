import type { MovementReferenceType } from '@/core/shared/enums/movement-reference-type.enum'
import type { MovementType } from '@/core/shared/enums/movement-type.enum'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'

export interface MovementResponse {
  id: number
  product_id: number
  type: MovementType
  quantity: number
  unit_cost: string | number
  movement_date: string
  reference_type: MovementReferenceType
  reference_id: number
  product?: ProductResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface Movement {
  id: number
  productId: number
  type: MovementType
  quantity: number
  unitCost: number
  movementDate: string
  referenceType: MovementReferenceType
  referenceId: number
  product: Product | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export function toMovement(response: MovementResponse): Movement {
  return {
    id: response.id,
    productId: response.product_id,
    type: response.type,
    quantity: Number(response.quantity),
    unitCost: Number(response.unit_cost),
    movementDate: response.movement_date,
    referenceType: response.reference_type,
    referenceId: response.reference_id,
    product: response.product ? toProduct(response.product) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}
