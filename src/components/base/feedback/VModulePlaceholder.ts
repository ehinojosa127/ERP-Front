import { defineComponent, type PropType } from 'vue'

import VCard from '@/components/base/card/VCard.vue'
import VEmptyState from '@/components/base/empty-state/VEmptyState.vue'
import VIcon from '@/components/base/icon/VIcon.vue'

import type { IconName } from '@/components/base/icon/icon.catalog'

export default defineComponent({
  name: 'VModulePlaceholder',

  components: {
    VCard,
    VEmptyState,
    VIcon,
  },

  props: {
    icon: { type: String as PropType<IconName>, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    plannedEntities: { type: Array as PropType<readonly string[]> },
  },
})
