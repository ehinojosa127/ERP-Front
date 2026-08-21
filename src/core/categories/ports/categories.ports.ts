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

export interface GetCategoriesPort {
  execute(query: GetCategoriesQuery): Promise<PaginatedResult<Category>>
}

export interface GetCategoryPort {
  execute(query: GetCategoryQuery): Promise<Category>
}

export interface CreateCategoryPort {
  execute(command: CreateCategoryCommand): Promise<Category>
}

export interface UpdateCategoryPort {
  execute(command: UpdateCategoryCommand): Promise<Category>
}

export interface DeleteCategoryPort {
  execute(command: DeleteCategoryCommand): Promise<void>
}
