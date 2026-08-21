import {
  toCategory,
  type Category,
  type CategoryResponse,
} from '@/core/categories/entities/view/category.view'
import {
  toAttribute,
  type AttributeResponse,
  type InventoryAttribute,
} from '@/core/attributes/entities/view/attribute.view'

export interface ProductDetailResponse {
  id: number
  product_id: number
  attribute_id: number
  value: string
  attribute?: AttributeResponse | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface ProductDetail {
  id: number
  productId: number
  attributeId: number
  value: string
  attribute: InventoryAttribute | null
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export interface ProductResponse {
  id: number
  name: string
  description: string | null
  sale_price: string | number
  sku: string
  stock: number
  category_id: number
  category?: CategoryResponse | null
  details?: ProductDetailResponse[] | null
  created_at: string | null
  created_by: number | null
  updated_at: string | null
  updated_by: number | null
}

export interface Product {
  id: number
  name: string
  description: string | null
  salePrice: number
  sku: string
  stock: number
  categoryId: number
  category: Category | null
  details: ProductDetail[]
  createdAt: string | null
  createdBy: number | null
  updatedAt: string | null
  updatedBy: number | null
}

export function toProductDetail(response: ProductDetailResponse): ProductDetail {
  return {
    id: response.id,
    productId: response.product_id,
    attributeId: response.attribute_id,
    value: response.value,
    attribute: response.attribute ? toAttribute(response.attribute) : null,
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}

export function toProduct(response: ProductResponse): Product {
  return {
    id: response.id,
    name: response.name,
    description: response.description,
    salePrice: Number(response.sale_price),
    sku: response.sku,
    stock: Number(response.stock ?? 0),
    categoryId: response.category_id,
    category: response.category ? toCategory(response.category) : null,
    details: (response.details ?? []).map(toProductDetail),
    createdAt: response.created_at,
    createdBy: response.created_by,
    updatedAt: response.updated_at,
    updatedBy: response.updated_by,
  }
}
