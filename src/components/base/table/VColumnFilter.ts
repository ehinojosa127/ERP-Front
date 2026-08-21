import {
  computed,
  defineComponent,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'

const PANEL_WIDTH_PX = 224
const PANEL_GAP_PX = 4
const VIEWPORT_PADDING_PX = 8
const FALLBACK_PANEL_HEIGHT_PX = 200

export default defineComponent({
  name: 'VColumnFilter',

  components: {
    VButton,
    VIcon,
  },

  props: {
    title: { type: String, required: true },
    active: { type: Boolean, default: false },
    label: { type: String, default: 'Filtrar' },
  },

  emits: ['clear'],

  setup(props, { emit }) {
    const isOpen = ref(false)
    const rootRef = ref<HTMLElement | null>(null)
    const panelRef = ref<HTMLElement | null>(null)
    const panelStyle = ref<Record<string, string>>({})

    const buttonClass = computed(() =>
      props.active
        ? 'text-accent hover:bg-accent/10'
        : 'text-muted hover:bg-surface-muted hover:text-foreground',
    )

    function close(): void {
      isOpen.value = false
    }

    function handleClear(): void {
      emit('clear')
      close()
    }

    function positionPanel(): void {
      const trigger = rootRef.value
      const panel = panelRef.value

      if (!trigger || !panel) {
        return
      }

      const rect = trigger.getBoundingClientRect()

      let left = rect.left + rect.width / 2 - PANEL_WIDTH_PX / 2
      left = Math.max(
        VIEWPORT_PADDING_PX,
        Math.min(left, window.innerWidth - PANEL_WIDTH_PX - VIEWPORT_PADDING_PX),
      )

      let top = rect.bottom + PANEL_GAP_PX
      const panelHeight = panel.offsetHeight || FALLBACK_PANEL_HEIGHT_PX

      if (top + panelHeight > window.innerHeight - VIEWPORT_PADDING_PX) {
        top = Math.max(
          VIEWPORT_PADDING_PX,
          rect.top - panelHeight - PANEL_GAP_PX,
        )
      }

      panelStyle.value = {
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        width: `${PANEL_WIDTH_PX}px`,
        zIndex: '60',
      }
    }

    async function openAndPosition(): Promise<void> {
      isOpen.value = true
      await nextTick()
      positionPanel()
    }

    function openPanel(): void {
      void openAndPosition()
    }

    function onDocumentPointerDown(event: MouseEvent): void {
      const target = event.target as Node | null

      if (
        !target ||
        rootRef.value?.contains(target) ||
        panelRef.value?.contains(target)
      ) {
        return
      }

      close()
    }

    function onKeydown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        close()
      }
    }

    function onViewportChange(): void {
      if (isOpen.value) {
        positionPanel()
      }
    }

    watch(isOpen, async (open) => {
      if (open) {
        await nextTick()
        positionPanel()
      }
    })

    onMounted(() => {
      document.addEventListener('pointerdown', onDocumentPointerDown)
      document.addEventListener('keydown', onKeydown)
      window.addEventListener('resize', onViewportChange)
      window.addEventListener('scroll', onViewportChange, true)
    })

    onUnmounted(() => {
      document.removeEventListener('pointerdown', onDocumentPointerDown)
      document.removeEventListener('keydown', onKeydown)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('scroll', onViewportChange, true)
    })

    function setRootEl(el: unknown): void {
      rootRef.value = el instanceof HTMLElement ? el : null
    }

    function setPanelEl(el: unknown): void {
      panelRef.value = el instanceof HTMLElement ? el : null
    }

    return {
      isOpen,
      panelStyle,
      buttonClass,
      openPanel,
      close,
      handleClear,
      setRootEl,
      setPanelEl,
    }
  },
})
