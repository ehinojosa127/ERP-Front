import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateProductCommand,
  DeleteProductCommand,
  DeleteProductDetailCommand,
  UpdateProductCommand,
} from '@/core/products/entities/command/product.commands'
import type {
  GetProductQuery,
  GetProductsQuery,
} from '@/core/products/entities/query/product.queries'
import type { Product } from '@/core/products/entities/view/product.view'

export interface GetProductsPort {
  execute(query: GetProductsQuery): Promise<PaginatedResult<Product>>
}

export interface GetProductPort {
  execute(query: GetProductQuery): Promise<Product>
}

export interface CreateProductPort {
  execute(command: CreateProductCommand): Promise<Product>
}

export interface UpdateProductPort {
  execute(command: UpdateProductCommand): Promise<Product>
}

export interface DeleteProductPort {
  execute(command: DeleteProductCommand): Promise<void>
}

export interface DeleteProductDetailPort {
  execute(command: DeleteProductDetailCommand): Promise<void>
}
