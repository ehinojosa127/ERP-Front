export interface ProductDetailInput {
  id?: number
  attributeId: number
  value: string
}

export interface CreateProductCommand {
  name: string
  description: string | null
  salePrice: number
  categoryId: number
  details: ProductDetailInput[]
}

export interface UpdateProductCommand extends CreateProductCommand {
  id: number
}

export interface DeleteProductCommand {
  id: number
}

export interface DeleteProductDetailCommand {
  productId: number
  detailId: number
}
