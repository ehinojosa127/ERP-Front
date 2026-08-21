import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  CreateCategoryCommand,
  DeleteCategoryCommand,
  UpdateCategoryCommand,
} from '@/core/categories/entities/command/category.commands'
import type { Category } from '@/core/categories/entities/view/category.view'
import { CategoriesService } from '@/core/categories/services/categories.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useCategoriesStore = defineStore('categories', () => {
  const categoriesService = CategoriesService.getInstance()
  const selectedCategory = ref<Category | null>(null)

  const list = createPaginatedList<Category>((params) =>
    categoriesService.getCategories({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
    }),
  )

  function selectCategory(category: Category | null): void {
    selectedCategory.value = category
  }

  async function createCategory(
    command: CreateCategoryCommand,
  ): Promise<Category> {
    let created: Category

    try {
      created = await categoriesService.createCategory(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()

    return created
  }

  async function updateCategory(command: UpdateCategoryCommand): Promise<void> {
    try {
      await categoriesService.updateCategory(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function deleteCategory(command: DeleteCategoryCommand): Promise<void> {
    try {
      await categoriesService.deleteCategory(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    if (selectedCategory.value?.id === command.id) {
      selectCategory(null)
    }

    await list.reload()
  }

  return {
    categories: list.items,
    selectedCategory,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchCategories: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    createCategory,
    updateCategory,
    deleteCategory,
    selectCategory,
  }
})
