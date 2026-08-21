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

import CategoryFormModal from '@/components/business/inventory/categories/modals/category-form-modal/category-form-modal.vue'
import CategoryTable from '@/components/business/inventory/categories/category-table/category-table.vue'

import { categories } from '@/composables/categories/categories.composable'

import type { Category } from '@/core/categories/entities/view/category.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { normalizeError } from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'Category',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VConfirmDialog,
    VPagination,
    CategoryFormModal,
    CategoryTable,
  },

  setup() {
    const {
      categories: items,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchCategories,
      deleteCategory,
      setSearchTerm,
      setPage,
    } = categories()

    const isFormOpen = ref(false)
    const isConfirmOpen = ref(false)
    const categoryToEdit = ref<Category | null>(null)
    const categoryToDelete = ref<Category | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const deleteMessage = computed(() => {
      const target = categoryToDelete.value

      if (!target) {
        return ''
      }

      return `¿Deseas eliminar la categoría ${target.name}? Esta acción no se puede deshacer.`
    })

    function openCreateForm(): void {
      categoryToEdit.value = null
      deleteError.value = ''
      isFormOpen.value = true
    }

    function openEditForm(target: Category): void {
      categoryToEdit.value = target
      deleteError.value = ''
      isFormOpen.value = true
    }

    function handleSaved(): void {
      const wasEditing = categoryToEdit.value !== null
      successMessage.value = wasEditing
        ? 'Categoría actualizada correctamente.'
        : 'Categoría creada correctamente.'
      categoryToEdit.value = null
    }

    function openDeleteConfirm(target: Category): void {
      categoryToDelete.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    async function confirmDelete(): Promise<void> {
      const target = categoryToDelete.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true
      deleteError.value = ''

      try {
        await deleteCategory({ id: target.id })
        categoryToDelete.value = null
        successMessage.value = `Categoría «${target.name}» eliminada correctamente.`
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
      } finally {
        isDeleting.value = false
        isConfirmOpen.value = false
      }
    }

    function handleRetry(): void {
      void fetchCategories()
    }

    onMounted(handleRetry)

    return {
      categories: items,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      listStatus: status,
      isFormOpen,
      isConfirmOpen,
      categoryToEdit,
      isDeleting,
      deleteError,
      successMessage,
      deleteMessage,
      openCreateForm,
      openEditForm,
      openDeleteConfirm,
      confirmDelete,
      handleSaved,
      handleRetry,
      setPage,
      createPermission: PERMISSION_REQUIREMENTS.CATEGORIES_CREATE,
    }
  },
})
