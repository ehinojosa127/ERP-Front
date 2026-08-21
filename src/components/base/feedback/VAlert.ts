import { computed, defineComponent, onUnmounted, watch, type PropType } from 'vue'

import VIcon from '@/components/base/icon/VIcon.vue'

type AlertVariant = 'error' | 'warning' | 'info' | 'success'

export default defineComponent({
  name: 'VAlert',

  components: {
    VIcon,
  },

  props: {
    variant: { type: String as PropType<AlertVariant>, default: 'error' },
    message: { type: String, required: true },
    duration: { type: Number },
  },

  emits: ['dismiss'],

  setup(props, { emit }) {
    const DEFAULT_PAGE_ALERT_MS = 5000

    let dismissTimer: ReturnType<typeof setTimeout> | null = null

    function clearDismissTimer(): void {
      if (dismissTimer !== null) {
        clearTimeout(dismissTimer)
        dismissTimer = null
      }
    }

    function scheduleDismiss(): void {
      clearDismissTimer()

      if (!props.message || props.duration === undefined) {
        return
      }

      const ms = props.duration > 0 ? props.duration : DEFAULT_PAGE_ALERT_MS

      dismissTimer = setTimeout(() => {
        dismissTimer = null
        emit('dismiss')
      }, ms)
    }

    watch(
      () => [props.message, props.duration] as const,
      () => {
        scheduleDismiss()
      },
      { immediate: true },
    )

    onUnmounted(() => {
      clearDismissTimer()
    })

    const alertClasses = computed(() => {
      const variants: Record<AlertVariant, string> = {
        error:
          'border-[var(--color-danger)]/30 bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] text-[var(--color-danger)]',
        warning:
          'border-[var(--color-warning)]/30 bg-[color-mix(in_srgb,var(--color-warning)_10%,transparent)] text-[var(--color-warning)]',
        info: 'border-accent/30 bg-accent/10 text-accent',
        success:
          'border-[var(--color-success)]/30 bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)] text-[var(--color-success)]',
      }

      return variants[props.variant]
    })

    return { alertClasses }
  },
})
