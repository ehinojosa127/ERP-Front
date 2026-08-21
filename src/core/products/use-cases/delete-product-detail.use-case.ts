import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteProductDetailCommand } from '@/core/products/entities/command/product.commands'
import type { DeleteProductDetailPort } from '@/core/products/ports/products.ports'

export class DeleteProductDetailUseCase
  extends SingletonBase
  implements DeleteProductDetailPort
{
  async execute(command: DeleteProductDetailCommand): Promise<void> {
    await httpAdapter.delete(
      API_ENDPOINTS.PRODUCTS.DETAIL(command.productId, command.detailId),
    )
  }
}
