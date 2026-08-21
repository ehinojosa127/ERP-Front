import { computed, defineComponent, type PropType } from 'vue'

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info'

export default defineComponent({
  name: 'VBadge',

  props: {
    variant: { type: String as PropType<BadgeVariant>, default: 'default' },
  },

  setup(props) {
    const badgeClasses = computed(() => {
      const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium'

      const variants: Record<BadgeVariant, string> = {
        default: 'bg-surface-muted text-foreground',
        success: 'bg-[color-mix(in_srgb,var(--color-success)_15%,transparent)] text-[var(--color-success)]',
        warning: 'bg-[color-mix(in_srgb,var(--color-warning)_15%,transparent)] text-[var(--color-warning)]',
        danger: 'bg-[color-mix(in_srgb,var(--color-danger)_15%,transparent)] text-[var(--color-danger)]',
        info: 'bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-accent',
      }

      return [base, variants[props.variant]].join(' ')
    })

    return { badgeClasses }
  },
})
