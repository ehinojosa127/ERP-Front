import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  CreateProductCommand,
  DeleteProductCommand,
  UpdateProductCommand,
} from '@/core/products/entities/command/product.commands'
import type { Product } from '@/core/products/entities/view/product.view'
import { ProductsService } from '@/core/products/services/products.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useProductsStore = defineStore('products', () => {
  const productsService = ProductsService.getInstance()
  const selectedProduct = ref<Product | null>(null)
  const categoryFilter = ref<number | null>(null)
  const minPriceFilter = ref<number | null>(null)
  const maxPriceFilter = ref<number | null>(null)

  const list = createPaginatedList<Product>((params) =>
    productsService.getProducts({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
      categoryId: categoryFilter.value ?? undefined,
      minPrice: minPriceFilter.value ?? undefined,
      maxPrice: maxPriceFilter.value ?? undefined,
    }),
  )

  const hasAdvancedFilters = computed(
    () =>
      categoryFilter.value !== null ||
      minPriceFilter.value !== null ||
      maxPriceFilter.value !== null,
  )

  function selectProduct(product: Product | null): void {
    selectedProduct.value = product
  }

  function setCategoryFilter(categoryId: number | null): void {
    if (categoryFilter.value === categoryId) {
      return
    }

    categoryFilter.value = categoryId
    void list.reloadFromFirstPage()
  }

  function setPriceFilter(min: number | null, max: number | null): void {
    if (minPriceFilter.value === min && maxPriceFilter.value === max) {
      return
    }

    minPriceFilter.value = min
    maxPriceFilter.value = max
    void list.reloadFromFirstPage()
  }

  function clearAdvancedFilters(): void {
    const hadFilters = hasAdvancedFilters.value
    categoryFilter.value = null
    minPriceFilter.value = null
    maxPriceFilter.value = null

    if (hadFilters) {
      void list.reloadFromFirstPage()
    }
  }

  async function createProduct(command: CreateProductCommand): Promise<Product> {
    try {
      const created = await productsService.createProduct(command)
      await list.reload()
      return created
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function updateProduct(command: UpdateProductCommand): Promise<Product> {
    try {
      const updated = await productsService.updateProduct(command)
      await list.reload()
      return updated
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function deleteProduct(command: DeleteProductCommand): Promise<void> {
    try {
      await productsService.deleteProduct(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    if (selectedProduct.value?.id === command.id) {
      selectProduct(null)
    }

    await list.reload()
  }

  async function refreshSelectedProduct(): Promise<void> {
    if (!selectedProduct.value) {
      return
    }

    try {
      selectedProduct.value = await productsService.getProduct({
        id: selectedProduct.value.id,
      })
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  return {
    products: list.items,
    selectedProduct,
    categoryFilter,
    minPriceFilter,
    maxPriceFilter,
    hasAdvancedFilters,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchProducts: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    setCategoryFilter,
    setPriceFilter,
    clearAdvancedFilters,
    createProduct,
    updateProduct,
    deleteProduct,
    selectProduct,
    refreshSelectedProduct,
  }
})
