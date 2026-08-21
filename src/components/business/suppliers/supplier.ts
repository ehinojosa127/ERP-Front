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
import VPageLayout from '@/components/base/layout/VPageLayout.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import type { SelectOption } from '@/components/base/select/VSelect'

import SupplierDetailModal from '@/components/business/suppliers/modals/supplier-detail-modal/supplier-detail-modal.vue'
import SupplierFormModal from '@/components/business/suppliers/modals/supplier-form-modal/supplier-form-modal.vue'
import SupplierTable from '@/components/business/suppliers/supplier-table/supplier-table.vue'

import { suppliers } from '@/composables/suppliers/suppliers.composable'
import {
  SUPPLIER_KIND,
  SUPPLIER_KIND_ALL,
  SUPPLIER_KIND_LABELS,
  supplierDisplayName,
  type Supplier,
  type SupplierKindFilter,
} from '@/core/suppliers/entities/view/supplier.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { normalizeError } from '@/utils/error-normalizer.util'

const KIND_FILTER_OPTIONS: readonly SelectOption[] = [
  { label: 'Todos', value: SUPPLIER_KIND_ALL },
  {
    label: SUPPLIER_KIND_LABELS[SUPPLIER_KIND.PERSON],
    value: SUPPLIER_KIND.PERSON,
  },
  {
    label: SUPPLIER_KIND_LABELS[SUPPLIER_KIND.COMPANY],
    value: SUPPLIER_KIND.COMPANY,
  },
]

function parseKindFilter(value: string): SupplierKindFilter {
  if (
    value === SUPPLIER_KIND.PERSON ||
    value === SUPPLIER_KIND.COMPANY ||
    value === SUPPLIER_KIND_ALL
  ) {
    return value
  }

  return SUPPLIER_KIND_ALL
}

export default defineComponent({
  name: 'Supplier',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VPagination,
    SupplierDetailModal,
    SupplierFormModal,
    SupplierTable,
  },

  setup() {
    const {
      suppliers: items,
      selectedSupplier,
      status,
      errorMessage,
      searchTerm,
      kindFilter,
      currentPage,
      totalPages,
      totalItems,
      fetchSuppliers,
      deleteSupplier,
      selectSupplier,
      setSearchTerm,
      setKindFilter,
      setPage,
    } = suppliers()

    const isFormOpen = ref(false)
    const isDetailOpen = ref(false)
    const isConfirmOpen = ref(false)
    const supplierToEdit = ref<Supplier | null>(null)
    const supplierToDelete = ref<Supplier | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    /** `VSelect` trabaja con strings: aquí se normaliza al tipo del dominio. */
    const kind = computed<string>({
      get: () => kindFilter.value,
      set: (value) => setKindFilter(parseKindFilter(value)),
    })

    const isKindFilterActive = computed(
      () => kindFilter.value !== SUPPLIER_KIND_ALL,
    )

    function clearKindFilter(): void {
      setKindFilter(SUPPLIER_KIND_ALL)
    }

    const deleteMessage = computed(() => {
      const target = supplierToDelete.value

      if (!target) {
        return ''
      }

      return `¿Deseas eliminar al proveedor ${supplierDisplayName(target)}? Esta acción no se puede deshacer.`
    })

    function openCreateForm(): void {
      supplierToEdit.value = null
      isFormOpen.value = true
    }

    function openEditForm(target: Supplier): void {
      supplierToEdit.value = target
      isFormOpen.value = true
    }

    /** El store recarga la lista tras guardar; aquí solo salimos de edición. */
    function handleSaved(): void {
      const wasEditing = supplierToEdit.value !== null
      successMessage.value = wasEditing
        ? 'Proveedor actualizado correctamente.'
        : 'Proveedor creado correctamente.'
      supplierToEdit.value = null
      deleteError.value = ''
    }

    function openDetail(target: Supplier): void {
      selectSupplier(target)
      isDetailOpen.value = true
    }

    function openDeleteConfirm(target: Supplier): void {
      supplierToDelete.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    async function confirmDelete(): Promise<void> {
      const target = supplierToDelete.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true
      deleteError.value = ''

      try {
        await deleteSupplier({ id: target.id })
        supplierToDelete.value = null
        successMessage.value = `Proveedor ${supplierDisplayName(target)} eliminado correctamente.`
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
      } finally {
        isDeleting.value = false
        isConfirmOpen.value = false
      }
    }

    function handleRetry(): void {
      void fetchSuppliers()
    }

    onMounted(handleRetry)

    return {
      suppliers: items,
      selectedSupplier,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      kind,
      kindFilterOptions: KIND_FILTER_OPTIONS,
      isKindFilterActive,
      listStatus: status,
      isFormOpen,
      isDetailOpen,
      isConfirmOpen,
      supplierToEdit,
      isDeleting,
      deleteError,
      successMessage,
      deleteMessage,
      openCreateForm,
      openEditForm,
      openDetail,
      openDeleteConfirm,
      confirmDelete,
      handleSaved,
      handleRetry,
      setPage,
      clearKindFilter,
      createPermission: PERMISSION_REQUIREMENTS.SUPPLIERS_CREATE,
    }
  },
})
