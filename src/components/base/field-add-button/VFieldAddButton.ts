import { defineComponent, type PropType } from 'vue'

import VIcon from '@/components/base/icon/VIcon.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { PermissionRequirement } from '@/utils/permission.util'

export default defineComponent({
  name: 'VFieldAddButton',

  components: {
    VIcon,
    VTooltip,
  },

  props: {
    label: { type: String, default: 'Crear nuevo' },
    permission: { type: Object as PropType<PermissionRequirement> },
    disabled: { type: Boolean, default: false },
  },

  emits: ['click'],

  setup(_props, { emit }) {
    const buttonClass =
      'field-add-btn inline-flex size-5 shrink-0 items-center justify-center rounded text-muted transition-colors hover:bg-surface-muted hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-40'

    return {
      buttonClass,
      emit,
    }
  },
})
