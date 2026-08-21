import { computed, defineComponent, type PropType } from 'vue'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export default defineComponent({
  name: 'VButton',

  props: {
    variant: { type: String as PropType<ButtonVariant>, default: 'primary' },
    size: { type: String as PropType<ButtonSize>, default: 'md' },
    type: {
      type: String as PropType<'button' | 'submit' | 'reset'>,
      default: 'button',
    },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    iconOnly: { type: Boolean, default: false },
  },

  emits: ['click'],

  setup(props) {
    const buttonClasses = computed(() => {
      const base =
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50'

      const variants: Record<ButtonVariant, string> = {
        primary: 'bg-accent text-white hover:opacity-90',
        secondary:
          'border border-border-default bg-surface-muted text-foreground hover:bg-surface',
        ghost: 'text-foreground hover:bg-surface-muted',
        danger: 'bg-[var(--color-danger)] text-white hover:opacity-90',
      }

      const sizes: Record<ButtonSize, string> = props.iconOnly
        ? {
            sm: 'size-8 shrink-0 p-0 text-sm',
            md: 'size-10 shrink-0 p-0 text-sm',
            lg: 'size-11 shrink-0 p-0 text-base',
          }
        : {
            sm: 'h-8 min-w-8 px-3.5 text-sm',
            md: 'h-10 min-w-10 px-4 text-sm',
            lg: 'h-11 min-w-11 px-5 text-base',
          }

      return [
        base,
        variants[props.variant ?? 'primary'],
        sizes[props.size ?? 'md'],
      ].join(' ')
    })

    return { buttonClasses }
  },
})
