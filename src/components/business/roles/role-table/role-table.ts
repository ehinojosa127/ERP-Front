import {
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { Role } from '@/core/roles/entities/view/role.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  displayValue,
  formatDateTime,
} from '@/utils/date-formatter.util'

export interface RoleTableProps {
  roles: readonly Role[]
}

export default defineComponent({
  name: 'RoleTable',

  components: {
    VBadge,
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    roles: {
      type: Array as PropType<readonly Role[]>,
      required: true,
    },
  },

  emits: ['edit', 'manage-permissions', 'delete'],

  setup(_props, { emit }) {
    function permissionsLabel(role: Role): string {
      const total = role.permissionIds.length

      return total === 1 ? '1 permiso' : `${total} permisos`
    }

    return {
      emit,
      displayValue,
      formatDateTime,
      permissionsLabel,
      updatePermission: PERMISSION_REQUIREMENTS.ROLES_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.ROLES_DELETE,
    }
  },
})
