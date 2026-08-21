import {
  computed,
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import { permissions } from '@/composables/auth/permissions.composable'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import type { User } from '@/core/users/entities/view/user.view'
import { displayValue, formatDateTime } from '@/utils/date-formatter.util'

export interface UserTableProps {
  users: readonly User[]
}

export default defineComponent({
  name: 'UserTable',

  components: {
    VBadge,
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    users: {
      type: Array as PropType<readonly User[]>,
      required: true,
    },
  },

  emits: ['edit', 'delete'],

  setup(_props, { emit }) {
    const { hasPermissions } = permissions()

    /** Con cero acciones disponibles la columna muestra un texto en su lugar. */
    const hasRowActions = computed(() =>
      hasPermissions(PERMISSION_REQUIREMENTS.USERS_ROW_ACTIONS),
    )

    return {
      emit,
      hasRowActions,
      updatePermission: PERMISSION_REQUIREMENTS.USERS_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.USERS_DELETE,
      displayValue,
      formatDateTime,
    }
  },
})
