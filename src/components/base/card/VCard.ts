import { defineComponent, type PropType } from 'vue'

type CardPadding = 'none' | 'sm' | 'md' | 'lg'

export default defineComponent({
  name: 'VCard',

  props: {
    title: { type: String },
    subtitle: { type: String },
    padding: { type: String as PropType<CardPadding>, default: 'md' },
  },

  setup() {
    const paddingClasses: Record<CardPadding, string> = {
      none: 'p-0',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    }

    return { paddingClasses }
  },
})
