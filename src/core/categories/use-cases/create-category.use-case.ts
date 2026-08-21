import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateCategoryCommand } from '@/core/categories/entities/command/category.commands'
import {
  toCategory,
  type Category,
  type CategoryResponse,
} from '@/core/categories/entities/view/category.view'
import type { CreateCategoryPort } from '@/core/categories/ports/categories.ports'

export class CreateCategoryUseCase
  extends SingletonBase
  implements CreateCategoryPort
{
  async execute(command: CreateCategoryCommand): Promise<Category> {
    const response = await httpAdapter.post<ApiEnvelope<CategoryResponse>>(
      API_ENDPOINTS.CATEGORIES.BASE,
      { name: command.name },
    )

    return toCategory(response.data)
  }
}
