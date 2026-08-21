import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateCategoryCommand } from '@/core/categories/entities/command/category.commands'
import {
  toCategory,
  type Category,
  type CategoryResponse,
} from '@/core/categories/entities/view/category.view'
import type { UpdateCategoryPort } from '@/core/categories/ports/categories.ports'

export class UpdateCategoryUseCase
  extends SingletonBase
  implements UpdateCategoryPort
{
  async execute(command: UpdateCategoryCommand): Promise<Category> {
    const response = await httpAdapter.put<ApiEnvelope<CategoryResponse>>(
      API_ENDPOINTS.CATEGORIES.BY_ID(command.id),
      { name: command.name },
    )

    return toCategory(response.data)
  }
}
