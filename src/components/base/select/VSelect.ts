import { computed, defineComponent, nextTick, onMounted, onUnmounted, ref, useId, watch, type PropType } from 'vue'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()

export default defineComponent({
  name: 'VSelect',
  props: {
    modelValue: { type: [String, Number] as PropType<string | number>, default: '' },
    label: { type: String },
    placeholder: { type: String },
    options: { type: Array as PropType<readonly SelectOption[]>, required: true },
    searchable: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
    error: { type: String },
    hint: { type: String },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const uid = useId()
    const inputId = computed(() => props.id ?? `select-${uid}`)
    const listId = `select-list-${uid}`
    const hasError = computed(() => Boolean(props.error))
    const root = ref<HTMLElement | null>(null)
    const trigger = ref<HTMLButtonElement | null>(null)
    const panel = ref<HTMLElement | null>(null)
    const searchInput = ref<HTMLInputElement | null>(null)
    const isOpen = ref(false)
    const search = ref('')
    const activeIndex = ref(-1)
    const panelStyle = ref<Record<string, string>>({})
    const selected = computed(() => props.options.find(option => String(option.value) === String(props.modelValue)))
    const choices = computed<SelectOption[]>(() => {
      const options = props.placeholder && !props.options.some(option => String(option.value) === '')
        ? [{ label: props.placeholder, value: '' }, ...props.options]
        : [...props.options]
      const words = normalize(search.value.trim()).split(/\s+/).filter(Boolean)
      return options.filter(option => words.every(word => normalize(option.label).includes(word)))
    })
    const activeId = computed(() => activeIndex.value >= 0 ? `${listId}-${activeIndex.value}` : undefined)

    function positionPanel(): void {
      if (!isOpen.value || !trigger.value) return
      const rect = trigger.value.getBoundingClientRect()
      const height = window.visualViewport?.height ?? window.innerHeight
      const width = Math.min(Math.max(rect.width, 240), window.innerWidth - 16)
      const below = height - rect.bottom - 8
      const above = rect.top - 8
      const upward = below < 260 && above > below
      const maxHeight = Math.max(80, Math.min(320, upward ? above : below))
      const top = upward ? Math.max(8, rect.top - Math.min(panel.value?.offsetHeight ?? maxHeight, maxHeight) - 4) : rect.bottom + 4
      panelStyle.value = {
        position: 'fixed', left: `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`,
        top: `${top}px`, width: `${width}px`, maxHeight: `${maxHeight}px`, zIndex: '100',
      }
    }
    function close(restoreFocus = false): void {
      isOpen.value = false
      search.value = ''
      if (restoreFocus) trigger.value?.focus()
    }
    async function open(): Promise<void> {
      if (props.disabled) return
      search.value = ''
      isOpen.value = true
      activeIndex.value = choices.value.findIndex(option => !option.disabled && String(option.value) === String(props.modelValue))
      if (activeIndex.value < 0) activeIndex.value = choices.value.findIndex(option => !option.disabled)
      await nextTick()
      positionPanel()
      searchInput.value?.focus()
      scrollActive()
    }
    function choose(option: SelectOption): void {
      if (option.disabled || props.disabled) return
      // Preserve the string-valued contract of the native select.
      emit('update:modelValue', String(option.value))
      close(true)
    }
    function scrollActive(): void {
      void nextTick(() => document.getElementById(activeId.value ?? '')?.scrollIntoView({ block: 'nearest' }))
    }
    function onKeydown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        close(true)
      } else if (event.key === 'Tab') {
        close(true)
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const direction = event.key === 'ArrowDown' ? 1 : -1
        for (let step = 1; step <= choices.value.length; step++) {
          const index = (activeIndex.value + direction * step + choices.value.length) % choices.value.length
          if (!choices.value[index]?.disabled) {
            activeIndex.value = index
            scrollActive()
            break
          }
        }
      } else if (event.key === 'Enter') {
        event.preventDefault()
        const option = choices.value[activeIndex.value]
        if (option) choose(option)
      }
    }
    function onOutside(event: Event): void {
      const target = event.target as Node | null
      if (target && !root.value?.contains(target) && !panel.value?.contains(target)) close()
    }
    watch(choices, () => {
      activeIndex.value = choices.value.findIndex(option => !option.disabled)
      void nextTick(positionPanel)
    })
    watch(() => props.disabled, disabled => { if (disabled) close() })
    onMounted(() => {
      document.addEventListener('pointerdown', onOutside)
      document.addEventListener('focusin', onOutside)
      window.addEventListener('resize', positionPanel)
      window.addEventListener('scroll', positionPanel, true)
      window.visualViewport?.addEventListener('resize', positionPanel)
    })
    onUnmounted(() => {
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
      window.removeEventListener('resize', positionPanel)
      window.removeEventListener('scroll', positionPanel, true)
      window.visualViewport?.removeEventListener('resize', positionPanel)
    })
    function onChange(event: Event): void {
      emit('update:modelValue', (event.target as HTMLSelectElement).value)
    }
    return { hasError, inputId, listId, root, trigger, panel, searchInput, isOpen, search, choices,
      selected, activeIndex, activeId, panelStyle, open, close, choose, onKeydown, onChange }
  },
})
