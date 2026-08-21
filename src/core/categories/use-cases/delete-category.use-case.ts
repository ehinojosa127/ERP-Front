import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteCategoryCommand } from '@/core/categories/entities/command/category.commands'
import type { DeleteCategoryPort } from '@/core/categories/ports/categories.ports'

export class DeleteCategoryUseCase
  extends SingletonBase
  implements DeleteCategoryPort
{
  async execute(command: DeleteCategoryCommand): Promise<void> {
    await httpAdapter.delete(API_ENDPOINTS.CATEGORIES.BY_ID(command.id))
  }
}
