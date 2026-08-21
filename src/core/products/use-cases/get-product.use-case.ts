import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetProductQuery } from '@/core/products/entities/query/product.queries'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'
import type { GetProductPort } from '@/core/products/ports/products.ports'

export class GetProductUseCase extends SingletonBase implements GetProductPort {
  async execute(query: GetProductQuery): Promise<Product> {
    const response = await httpAdapter.get<ApiEnvelope<ProductResponse>>(
      API_ENDPOINTS.PRODUCTS.BY_ID(query.id),
    )

    return toProduct(response.data)
  }
}
