export interface GetProductsQuery {
  search?: string
  page?: number
  perPage?: number
  categoryId?: number
  minPrice?: number
  maxPrice?: number
}

export interface GetProductQuery {
  id: number
}
