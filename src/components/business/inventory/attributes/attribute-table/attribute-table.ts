import {
  defineComponent,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { InventoryAttribute } from '@/core/attributes/entities/view/attribute.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { formatDateTime } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'AttributeTable',

  components: {
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    attributes: {
      type: Array as PropType<InventoryAttribute[]>,
      required: true,
    },
  },

  emits: ['edit', 'delete'],

  setup(_props, { emit }) {
    return {
      formatDateTime,
      updatePermission: PERMISSION_REQUIREMENTS.ATTRIBUTES_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.ATTRIBUTES_DELETE,
      emit,
    }
  },
})
