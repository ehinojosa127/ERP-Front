import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetProductsQuery } from '@/core/products/entities/query/product.queries'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'
import type { GetProductsPort } from '@/core/products/ports/products.ports'

type ProductsListResponse = ProductResponse[] | LaravelPaginator<ProductResponse>

export class GetProductsUseCase extends SingletonBase implements GetProductsPort {
  async execute(query: GetProductsQuery): Promise<PaginatedResult<Product>> {
    const response = await httpAdapter.get<ApiEnvelope<ProductsListResponse>>(
      API_ENDPOINTS.PRODUCTS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
          category_id: query.categoryId,
          min_price: query.minPrice,
          max_price: query.maxPrice,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toProduct),
    }
  }
}
