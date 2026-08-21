import { defineComponent, onBeforeUnmount, ref, type PropType } from 'vue'

export default defineComponent({
  name: 'VTooltip',

  props: {
    text: { type: String, required: true },
    placement: {
      type: String as PropType<'top' | 'bottom'>,
      default: 'top',
    },
  },

  setup(props) {
    const triggerRef = ref<HTMLElement | null>(null)
    const visible = ref(false)
    const top = ref(0)
    const left = ref(0)

    const TOOLTIP_GAP_PX = 8
    const TOOLTIP_LAYER_Z = 200

    function updatePosition(): void {
      const trigger = triggerRef.value

      if (!trigger) {
        return
      }

      const rect = trigger.getBoundingClientRect()
      left.value = rect.left + rect.width / 2
      top.value =
        props.placement === 'top'
          ? rect.top - TOOLTIP_GAP_PX
          : rect.bottom + TOOLTIP_GAP_PX
    }

    function show(): void {
      updatePosition()
      visible.value = true
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)
    }

    function hide(): void {
      visible.value = false
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }

    onBeforeUnmount(hide)

    return {
      triggerRef,
      visible,
      top,
      left,
      TOOLTIP_LAYER_Z,
      show,
      hide,
    }
  },
})
