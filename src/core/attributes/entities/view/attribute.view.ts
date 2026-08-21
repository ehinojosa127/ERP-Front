export interface AttributeResponse {
  id: number
  name: string
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface InventoryAttribute {
  id: number
  name: string
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export function toAttribute(response: AttributeResponse): InventoryAttribute {
  return {
    id: response.id,
    name: response.name,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}
