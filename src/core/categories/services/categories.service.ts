import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateCategoryCommand,
  DeleteCategoryCommand,
  UpdateCategoryCommand,
} from '@/core/categories/entities/command/category.commands'
import type {
  GetCategoriesQuery,
  GetCategoryQuery,
} from '@/core/categories/entities/query/category.queries'
import type { Category } from '@/core/categories/entities/view/category.view'
import type {
  CreateCategoryPort,
  DeleteCategoryPort,
  GetCategoriesPort,
  GetCategoryPort,
  UpdateCategoryPort,
} from '@/core/categories/ports/categories.ports'
import { CreateCategoryUseCase } from '@/core/categories/use-cases/create-category.use-case'
import { DeleteCategoryUseCase } from '@/core/categories/use-cases/delete-category.use-case'
import { GetCategoriesUseCase } from '@/core/categories/use-cases/get-categories.use-case'
import { GetCategoryUseCase } from '@/core/categories/use-cases/get-category.use-case'
import { UpdateCategoryUseCase } from '@/core/categories/use-cases/update-category.use-case'

export class CategoriesService extends SingletonBase {
  private readonly getCategoriesUseCase: GetCategoriesPort =
    GetCategoriesUseCase.getInstance()

  private readonly getCategoryUseCase: GetCategoryPort =
    GetCategoryUseCase.getInstance()

  private readonly createCategoryUseCase: CreateCategoryPort =
    CreateCategoryUseCase.getInstance()

  private readonly updateCategoryUseCase: UpdateCategoryPort =
    UpdateCategoryUseCase.getInstance()

  private readonly deleteCategoryUseCase: DeleteCategoryPort =
    DeleteCategoryUseCase.getInstance()

  getCategories(query: GetCategoriesQuery): Promise<PaginatedResult<Category>> {
    return this.getCategoriesUseCase.execute(query)
  }

  getCategory(query: GetCategoryQuery): Promise<Category> {
    return this.getCategoryUseCase.execute(query)
  }

  createCategory(command: CreateCategoryCommand): Promise<Category> {
    return this.createCategoryUseCase.execute(command)
  }

  updateCategory(command: UpdateCategoryCommand): Promise<Category> {
    return this.updateCategoryUseCase.execute(command)
  }

  deleteCategory(command: DeleteCategoryCommand): Promise<void> {
    return this.deleteCategoryUseCase.execute(command)
  }
}
