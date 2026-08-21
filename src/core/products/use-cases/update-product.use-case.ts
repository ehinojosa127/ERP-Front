import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateProductCommand } from '@/core/products/entities/command/product.commands'
import {
  toProduct,
  type Product,
  type ProductResponse,
} from '@/core/products/entities/view/product.view'
import type { UpdateProductPort } from '@/core/products/ports/products.ports'

export class UpdateProductUseCase
  extends SingletonBase
  implements UpdateProductPort
{
  async execute(command: UpdateProductCommand): Promise<Product> {
    const response = await httpAdapter.put<ApiEnvelope<ProductResponse>>(
      API_ENDPOINTS.PRODUCTS.BY_ID(command.id),
      {
        name: command.name,
        description: command.description,
        sale_price: command.salePrice,
        category_id: command.categoryId,
        details: command.details.map((detail) => ({
          id: detail.id,
          attribute_id: detail.attributeId,
          value: detail.value,
        })),
      },
    )

    return toProduct(response.data)
  }
}
