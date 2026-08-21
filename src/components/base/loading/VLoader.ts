import { defineComponent, type PropType } from 'vue'

type LoaderSize = 'sm' | 'md' | 'lg'

export default defineComponent({
  name: 'VLoader',

  props: {
    size: { type: String as PropType<LoaderSize>, default: 'md' },
    label: { type: String, default: 'Loading' },
  },

  setup() {
    const sizeClasses: Record<LoaderSize, string> = {
      sm: 'size-4 border-2',
      md: 'size-8 border-2',
      lg: 'size-12 border-[3px]',
    }

    return { sizeClasses }
  },
})
