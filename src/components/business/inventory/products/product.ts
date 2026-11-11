import {
  computed,
  defineComponent,
  onMounted,
  ref,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import type { SelectOption } from '@/components/base/select/VSelect'

import ProductDetailModal from '@/components/business/inventory/products/modals/product-detail-modal/product-detail-modal.vue'
import ProductFormModal from '@/components/business/inventory/products/modals/product-form-modal/product-form-modal.vue'
import ProductKardexModal from '@/components/business/inventory/products/modals/product-kardex-modal/product-kardex-modal.vue'
import ProductTable from '@/components/business/inventory/products/product-table/product-table.vue'

import { products } from '@/composables/products/products.composable'

import { CategoriesService } from '@/core/categories/services/categories.service'
import { loadLookupOptions } from '@/core/shared/utils/load-lookup-options.util'
import { LOOKUP_PAGE_SIZE } from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import type { Product } from '@/core/products/entities/view/product.view'

import { normalizeError } from '@/utils/error-normalizer.util'

const CATEGORY_FILTER_ALL = 'all'

function parseOptionalNumber(value: string): number | null {
  const trimmed = value.trim()

  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)

  return Number.isFinite(parsed) ? parsed : null
}

export default defineComponent({
  name: 'Product',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VConfirmDialog,
    VPagination,
    ProductDetailModal,
    ProductFormModal,
    ProductKardexModal,
    ProductTable,
  },

  setup() {
    const {
      products: items,
      selectedProduct,
      categoryFilter,
      minPriceFilter,
      maxPriceFilter,
      hasAdvancedFilters,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchProducts,
      deleteProduct,
      selectProduct,
      setSearchTerm,
      setCategoryFilter,
      setPriceFilter,
      clearAdvancedFilters,
      setPage,
    } = products()

    const categoriesService = CategoriesService.getInstance()
    const categoryOptions = ref<SelectOption[]>([
      { label: 'Todas las categorías', value: CATEGORY_FILTER_ALL },
    ])

    const minPriceDraft = ref('')
    const maxPriceDraft = ref('')

    const isFormOpen = ref(false)
    const isDetailOpen = ref(false)
    const isKardexOpen = ref(false)
    const isConfirmOpen = ref(false)
    const productToEdit = ref<Product | null>(null)
    const productForKardex = ref<Product | null>(null)
    const productToDelete = ref<Product | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const category = computed<string>({
      get: () =>
        categoryFilter.value === null
          ? CATEGORY_FILTER_ALL
          : String(categoryFilter.value),
      set: (value) => {
        if (value === CATEGORY_FILTER_ALL || value === '') {
          setCategoryFilter(null)
          return
        }

        setCategoryFilter(Number(value))
      },
    })

    const isCategoryFilterActive = computed(() => categoryFilter.value !== null)
    const isPriceFilterActive = computed(
      () => minPriceFilter.value !== null || maxPriceFilter.value !== null,
    )

    const deleteMessage = computed(() => {
      const target = productToDelete.value

      if (!target) {
        return ''
      }

      return `¿Deseas eliminar el producto ${target.name}? Esta acción no se puede deshacer.`
    })

    async function loadCategoryOptions(): Promise<void> {
      const result = await loadLookupOptions((page) => categoriesService.getCategories({ page, perPage: LOOKUP_PAGE_SIZE }))

      categoryOptions.value = [
        { label: 'Todas las categorías', value: CATEGORY_FILTER_ALL },
        ...result.items.map((item) => ({
          label: item.name,
          value: String(item.id),
        })),
      ]
    }

    function syncPriceDrafts(): void {
      minPriceDraft.value =
        minPriceFilter.value === null ? '' : String(minPriceFilter.value)
      maxPriceDraft.value =
        maxPriceFilter.value === null ? '' : String(maxPriceFilter.value)
    }

    function applyPriceFilter(): void {
      setPriceFilter(
        parseOptionalNumber(minPriceDraft.value),
        parseOptionalNumber(maxPriceDraft.value),
      )
    }

    function clearCategoryFilter(): void {
      setCategoryFilter(null)
    }

    function clearPriceFilter(): void {
      minPriceDraft.value = ''
      maxPriceDraft.value = ''
      setPriceFilter(null, null)
    }

    function clearAllAdvancedFilters(): void {
      minPriceDraft.value = ''
      maxPriceDraft.value = ''
      clearAdvancedFilters()
    }

    function openCreateForm(): void {
      productToEdit.value = null
      isFormOpen.value = true
    }

    function openEditForm(target: Product): void {
      productToEdit.value = target
      isFormOpen.value = true
    }

    function handleSaved(payload?: { id: number; sku: string }): void {
      const wasEditing = productToEdit.value !== null
      productToEdit.value = null
      deleteError.value = ''

      if (payload?.sku) {
        successMessage.value = `Producto creado: ${payload.sku}`
        return
      }

      successMessage.value = wasEditing
        ? 'Producto actualizado correctamente.'
        : 'Producto creado correctamente.'
    }

    function openDetail(target: Product): void {
      selectProduct(target)
      isDetailOpen.value = true
    }

    function openKardex(target: Product): void {
      productForKardex.value = target
      isKardexOpen.value = true
    }

    function openDeleteConfirm(target: Product): void {
      productToDelete.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    async function confirmDelete(): Promise<void> {
      const target = productToDelete.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true
      deleteError.value = ''

      try {
        await deleteProduct({ id: target.id })
        productToDelete.value = null
        successMessage.value = `Producto «${target.name}» eliminado correctamente.`
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
      } finally {
        isDeleting.value = false
        isConfirmOpen.value = false
      }
    }

    function handleRetry(): void {
      void fetchProducts()
    }

    onMounted(() => {
      syncPriceDrafts()
      void loadCategoryOptions()
      handleRetry()
    })

    return {
      products: items,
      selectedProduct,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      category,
      categoryOptions,
      minPriceDraft,
      maxPriceDraft,
      isCategoryFilterActive,
      isPriceFilterActive,
      hasAdvancedFilters,
      listStatus: status,
      isFormOpen,
      isDetailOpen,
      isKardexOpen,
      isConfirmOpen,
      productToEdit,
      productForKardex,
      isDeleting,
      deleteError,
      deleteMessage,
      successMessage,
      openCreateForm,
      openEditForm,
      openDetail,
      openKardex,
      openDeleteConfirm,
      confirmDelete,
      handleSaved,
      handleRetry,
      setPage,
      applyPriceFilter,
      clearCategoryFilter,
      clearPriceFilter,
      clearAllAdvancedFilters,
      createPermission: PERMISSION_REQUIREMENTS.PRODUCTS_CREATE,
    }
  },
})
