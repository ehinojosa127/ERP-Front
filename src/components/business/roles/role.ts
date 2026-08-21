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

import RoleFormModal from '@/components/business/roles/modals/role-form-modal/role-form-modal.vue'
import RolePermissionsModal from '@/components/business/roles/modals/role-permissions-modal/role-permissions-modal.vue'
import RoleTable from '@/components/business/roles/role-table/role-table.vue'

import { roles } from '@/composables/roles/roles.composable'
import type { Role } from '@/core/roles/entities/view/role.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { normalizeError } from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'Role',

  components: {
    VButton,
    VAlert,
    VDataState,
    VIcon,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VPagination,
    RoleFormModal,
    RolePermissionsModal,
    RoleTable,
  },

  setup() {
    const {
      roles: items,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchRoles,
      fetchPermissions,
      deleteRole,
      setSearchTerm,
      setPage,
    } = roles()

    const isFormOpen = ref(false)
    const isPermissionsOpen = ref(false)
    const isConfirmOpen = ref(false)
    const selectedRole = ref<Role | null>(null)
    const rolePendingDeletion = ref<Role | null>(null)
    const isDeleting = ref(false)
    const deleteError = ref('')
    const successMessage = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const confirmMessage = computed(() =>
      rolePendingDeletion.value
        ? `Se eliminará el rol "${rolePendingDeletion.value.name}". Esta acción no se puede deshacer si hay usuarios asignados (el sistema lo impedirá).`
        : '',
    )

    /** Tras recargar la lista el modal debe apuntar a la versión fresca del rol. */
    function syncSelectedRole(): void {
      if (!selectedRole.value) {
        return
      }

      const selectedId = selectedRole.value.id

      selectedRole.value = items.value.find((item) => item.id === selectedId) ?? null
    }

    function openCreateForm(): void {
      selectedRole.value = null
      deleteError.value = ''
      isFormOpen.value = true
    }

    function openEditForm(target: Role): void {
      selectedRole.value = target
      deleteError.value = ''
      isFormOpen.value = true
    }

    function openPermissions(target: Role): void {
      selectedRole.value = target
      isPermissionsOpen.value = true
    }

    function handleRoleSaved(): void {
      const wasEditing = selectedRole.value !== null
      successMessage.value = wasEditing
        ? 'Rol actualizado correctamente.'
        : 'Rol creado correctamente.'
      isFormOpen.value = false
      selectedRole.value = null
    }

    function handlePermissionsSaved(): void {
      successMessage.value = selectedRole.value
        ? `Permisos de «${selectedRole.value.name}» actualizados correctamente.`
        : 'Permisos del rol actualizados correctamente.'
      isPermissionsOpen.value = false
      syncSelectedRole()
    }

    function requestDeletion(target: Role): void {
      rolePendingDeletion.value = target
      deleteError.value = ''
      isConfirmOpen.value = true
    }

    function closeConfirm(): void {
      isConfirmOpen.value = false
      rolePendingDeletion.value = null
    }

    async function confirmDeletion(): Promise<void> {
      const target = rolePendingDeletion.value

      if (!target || isDeleting.value) {
        return
      }

      isDeleting.value = true

      try {
        await deleteRole({ id: target.id })
        successMessage.value = `Rol «${target.name}» eliminado correctamente.`
        closeConfirm()
      } catch (caught) {
        deleteError.value = normalizeError(caught).message
        isConfirmOpen.value = false
      } finally {
        isDeleting.value = false
      }
    }

    function retry(): void {
      void fetchRoles()
    }

    onMounted(() => {
      retry()
      // El catálogo de permisos alimenta el modal de asignación.
      void fetchPermissions()
    })

    return {
      roles: items,
      search,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      listStatus: status,
      isFormOpen,
      isPermissionsOpen,
      isConfirmOpen,
      selectedRole,
      isDeleting,
      deleteError,
      successMessage,
      confirmMessage,
      openCreateForm,
      openEditForm,
      openPermissions,
      handleRoleSaved,
      handlePermissionsSaved,
      requestDeletion,
      confirmDeletion,
      retry,
      setPage,
      createPermission: PERMISSION_REQUIREMENTS.ROLES_CREATE,
    }
  },
})
