import { computed, defineComponent, type PropType } from 'vue'

import { ICON_CATALOG, type IconName } from '@/components/base/icon/icon.catalog'

export default defineComponent({
  name: 'VIcon',

  props: {
    name: { type: String as PropType<IconName>, required: true },
    size: { type: Number, default: 20 },
  },

  setup(props) {
    const paths = computed<readonly string[]>(() => ICON_CATALOG[props.name])

    return { paths }
  },
})
