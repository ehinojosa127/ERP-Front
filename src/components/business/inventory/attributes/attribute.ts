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

import AttributeFormModal from '@/components/business/inventory/attributes/modals/attribute-form-modal/attribute-form-modal.vue'
import AttributeTable from '@/components/business/inventory/attributes/attribute-table/attribute-table.vue'

import { attributes } from '@/composables/attributes/attributes.composable'

import type { InventoryAttribute } from '@/core/attributes/entities/view/attribute.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { normalizeError } from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'Attribute',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VConfirmDialog,
    VPagination,
    AttributeFormModal,
    AttributeTable,
  },

  setup() {
    const {
      attributes: items,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchAttributes,
      deleteAttribute,
      setSearchTerm,
      setPage,
    } = attributes()

    const isFormOpen = ref(false)
    const isConfirmOpen = ref(false)
    const attributeToEdit = ref<InventoryAttribute | null>(null)
    const attributeToDelete = ref<InventoryAttribute | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const deleteMessage = computed(() => {
      const target = attributeToDelete.value

      if (!target) {
        return ''
      }

      return `¿Deseas eliminar el atributo ${target.name}? Esta acción no se puede deshacer.`
    })

    function openCreateForm(): void {
      attributeToEdit.value = null
      deleteError.value = ''
      isFormOpen.value = true
    }

    function openEditForm(target: InventoryAttribute): void {
      attributeToEdit.value = target
      deleteError.value = ''
      isFormOpen.value = true
    }

    function handleSaved(): void {
      const wasEditing = attributeToEdit.value !== null
      successMessage.value = wasEditing
        ? 'Atributo actualizado correctamente.'
        : 'Atributo creado correctamente.'
      attributeToEdit.value = null
    }

    function openDeleteConfirm(target: InventoryAttribute): void {
      attributeToDelete.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    async function confirmDelete(): Promise<void> {
      const target = attributeToDelete.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true
      deleteError.value = ''

      try {
        await deleteAttribute({ id: target.id })
        attributeToDelete.value = null
        successMessage.value = `Atributo «${target.name}» eliminado correctamente.`
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
      } finally {
        isDeleting.value = false
        isConfirmOpen.value = false
      }
    }

    function handleRetry(): void {
      void fetchAttributes()
    }

    onMounted(handleRetry)

    return {
      attributes: items,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      listStatus: status,
      isFormOpen,
      isConfirmOpen,
      attributeToEdit,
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
      createPermission: PERMISSION_REQUIREMENTS.ATTRIBUTES_CREATE,
    }
  },
})
