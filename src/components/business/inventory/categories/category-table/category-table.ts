import {
  defineComponent,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { Category } from '@/core/categories/entities/view/category.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { formatDateTime } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'CategoryTable',

  components: {
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    categories: {
      type: Array as PropType<Category[]>,
      required: true,
    },
  },

  emits: ['edit', 'delete'],

  setup(_props, { emit }) {
    return {
      formatDateTime,
      updatePermission: PERMISSION_REQUIREMENTS.CATEGORIES_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.CATEGORIES_DELETE,
      emit,
    }
  },
})
