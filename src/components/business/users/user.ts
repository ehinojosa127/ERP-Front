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

import UserFormModal from '@/components/business/users/modals/user-form-modal/user-form-modal.vue'
import UserTable from '@/components/business/users/user-table/user-table.vue'

import { users } from '@/composables/users/users.composable'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import type { User } from '@/core/users/entities/view/user.view'
import { normalizeError } from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'User',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VPagination,
    UserFormModal,
    UserTable,
  },

  setup() {
    const {
      users: items,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchUsers,
      deleteUser,
      setSearchTerm,
      setPage,
    } = users()

    const isFormOpen = ref(false)
    const isConfirmOpen = ref(false)
    const selectedUser = ref<User | null>(null)
    const userPendingDeletion = ref<User | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const confirmMessage = computed(() =>
      userPendingDeletion.value
        ? `Se eliminará la cuenta de "${userPendingDeletion.value.username}". Esta acción no se puede deshacer.`
        : '',
    )

    function openCreateForm(): void {
      selectedUser.value = null
      deleteError.value = ''
      isFormOpen.value = true
    }

    function openEditForm(target: User): void {
      selectedUser.value = target
      deleteError.value = ''
      isFormOpen.value = true
    }

    function handleSaved(): void {
      const wasEditing = selectedUser.value !== null
      successMessage.value = wasEditing
        ? 'Usuario actualizado correctamente.'
        : 'Usuario creado correctamente.'
      isFormOpen.value = false
      selectedUser.value = null
    }

    function requestDeletion(target: User): void {
      userPendingDeletion.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    function closeConfirm(): void {
      isConfirmOpen.value = false
      userPendingDeletion.value = null
    }

    async function confirmDeletion(): Promise<void> {
      const target = userPendingDeletion.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true

      try {
        await deleteUser({ id: target.id })
        successMessage.value = `Usuario "${target.username}" eliminado correctamente.`
        closeConfirm()
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
        isConfirmOpen.value = false
      } finally {
        isDeleting.value = false
      }
    }

    function retry(): void {
      void fetchUsers()
    }

    onMounted(retry)

    return {
      users: items,
      search,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      listStatus: status,
      createPermission: PERMISSION_REQUIREMENTS.USERS_CREATE,
      isFormOpen,
      isConfirmOpen,
      selectedUser,
      isDeleting,
      deleteError,
      successMessage,
      confirmMessage,
      openCreateForm,
      openEditForm,
      handleSaved,
      requestDeletion,
      confirmDeletion,
      retry,
      setPage,
    }
  },
})
