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

import CustomerTable from '@/components/business/customers/customer-table/customer-table.vue'
import CustomerDetailModal from '@/components/business/customers/modals/customer-detail-modal/customer-detail-modal.vue'
import CustomerFormModal from '@/components/business/customers/modals/customer-form-modal/customer-form-modal.vue'

import { customers } from '@/composables/customers/customers.composable'

import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'

import {
  PERMISSION_REQUIREMENTS,
} from '@/core/shared/constants/permissions.constant'

import {
  normalizeError,
} from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'Customer',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VPagination,
    CustomerTable,
    CustomerDetailModal,
    CustomerFormModal,
  },

  setup() {
    const {
      customers: items,
      selectedCustomer,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchCustomers,
      deleteCustomer,
      selectCustomer,
      setSearchTerm,
      setPage,
    } = customers()

    const isFormOpen = ref(false)
    const isDetailOpen = ref(false)
    const isConfirmOpen = ref(false)

    const customerToEdit = ref<Customer | null>(null)
    const customerToDelete = ref<Customer | null>(null)

    const isDeleting = ref(false)

    const actionError = ref('')
    const successMessage = ref('')

    const createPermission =
      PERMISSION_REQUIREMENTS.CUSTOMERS_CREATE

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const deleteMessage = computed<string>(() => {
      const target = customerToDelete.value

      if (!target) {
        return ''
      }

      return (
        `¿Deseas eliminar al cliente ${customerFullName(target)}? ` +
        'Esta acción no se puede deshacer.'
      )
    })

    const openCreateForm = (): void => {
      customerToEdit.value = null
      actionError.value = ''
      isFormOpen.value = true
    }

    const openEditForm = (target: Customer): void => {
      customerToEdit.value = target
      actionError.value = ''
      isFormOpen.value = true
    }

    const openDetail = (target: Customer): void => {
      selectCustomer(target)
      isDetailOpen.value = true
    }

    const askDelete = (target: Customer): void => {
      customerToDelete.value = target
      actionError.value = ''
      isConfirmOpen.value = true
    }

    const confirmDelete = async (): Promise<void> => {
      const target = customerToDelete.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true
      actionError.value = ''

      try {
        await deleteCustomer({
          id: target.id,
        })

        customerToDelete.value = null

        successMessage.value =
          `Cliente ${customerFullName(target)} eliminado correctamente.`
      } catch (caught: unknown) {
        actionError.value =
          normalizeError(caught).message
      } finally {
        isDeleting.value = false
        isConfirmOpen.value = false
      }
    }

    const handleSaved = (): void => {
      const wasEditing =
        customerToEdit.value !== null

      successMessage.value = wasEditing
        ? 'Cliente actualizado correctamente.'
        : 'Cliente creado correctamente.'

      customerToEdit.value = null
      actionError.value = ''
    }

    const handleRetry = (): void => {
      void fetchCustomers()
    }

    onMounted(handleRetry)

    return {
      customers: items,
      selectedCustomer,

      listStatus: status,
      errorMessage,

      currentPage,
      totalPages,
      totalItems,

      search,

      isFormOpen,
      isDetailOpen,
      isConfirmOpen,

      customerToEdit,

      isDeleting,

      actionError,
      successMessage,

      deleteMessage,

      createPermission,

      openCreateForm,
      openEditForm,
      openDetail,
      askDelete,
      confirmDelete,
      handleSaved,
      handleRetry,

      setPage,
    }
  },
})