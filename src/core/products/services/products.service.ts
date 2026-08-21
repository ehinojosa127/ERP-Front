import { SingletonBase } from '@/core/shared/base/singleton.base'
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
import type {
  CreateProductPort,
  DeleteProductDetailPort,
  DeleteProductPort,
  GetProductPort,
  GetProductsPort,
  UpdateProductPort,
} from '@/core/products/ports/products.ports'
import { CreateProductUseCase } from '@/core/products/use-cases/create-product.use-case'
import { DeleteProductDetailUseCase } from '@/core/products/use-cases/delete-product-detail.use-case'
import { DeleteProductUseCase } from '@/core/products/use-cases/delete-product.use-case'
import { GetProductUseCase } from '@/core/products/use-cases/get-product.use-case'
import { GetProductsUseCase } from '@/core/products/use-cases/get-products.use-case'
import { UpdateProductUseCase } from '@/core/products/use-cases/update-product.use-case'

export class ProductsService extends SingletonBase {
  private readonly getProductsUseCase: GetProductsPort =
    GetProductsUseCase.getInstance()

  private readonly getProductUseCase: GetProductPort =
    GetProductUseCase.getInstance()

  private readonly createProductUseCase: CreateProductPort =
    CreateProductUseCase.getInstance()

  private readonly updateProductUseCase: UpdateProductPort =
    UpdateProductUseCase.getInstance()

  private readonly deleteProductUseCase: DeleteProductPort =
    DeleteProductUseCase.getInstance()

  private readonly deleteProductDetailUseCase: DeleteProductDetailPort =
    DeleteProductDetailUseCase.getInstance()

  getProducts(query: GetProductsQuery): Promise<PaginatedResult<Product>> {
    return this.getProductsUseCase.execute(query)
  }

  getProduct(query: GetProductQuery): Promise<Product> {
    return this.getProductUseCase.execute(query)
  }

  createProduct(command: CreateProductCommand): Promise<Product> {
    return this.createProductUseCase.execute(command)
  }

  updateProduct(command: UpdateProductCommand): Promise<Product> {
    return this.updateProductUseCase.execute(command)
  }

  deleteProduct(command: DeleteProductCommand): Promise<void> {
    return this.deleteProductUseCase.execute(command)
  }

  deleteProductDetail(command: DeleteProductDetailCommand): Promise<void> {
    return this.deleteProductDetailUseCase.execute(command)
  }
}
