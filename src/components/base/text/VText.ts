import { computed, defineComponent, type PropType } from 'vue'

type TextVariant = 'title' | 'subtitle' | 'body' | 'caption' | 'error'

export default defineComponent({
  name: 'VText',

  props: {
    variant: { type: String as PropType<TextVariant>, default: 'body' },
    as: {
      type: String as PropType<'p' | 'span' | 'h1' | 'h2' | 'h3' | 'div'>,
      default: 'p',
    },
  },

  setup(props) {
    const textClasses = computed(() => {
      const variants: Record<TextVariant, string> = {
        title: 'text-xl font-semibold text-foreground',
        subtitle: 'text-sm font-medium text-foreground',
        body: 'text-sm text-foreground',
        caption: 'text-xs text-muted',
        error: 'text-sm text-[var(--color-danger)]',
      }

      return variants[props.variant]
    })

    return { textClasses }
  },
})
