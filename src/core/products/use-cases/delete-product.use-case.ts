import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteProductCommand } from '@/core/products/entities/command/product.commands'
import type { DeleteProductPort } from '@/core/products/ports/products.ports'

export class DeleteProductUseCase
  extends SingletonBase
  implements DeleteProductPort
{
  async execute(command: DeleteProductCommand): Promise<void> {
    await httpAdapter.delete(API_ENDPOINTS.PRODUCTS.BY_ID(command.id))
  }
}
