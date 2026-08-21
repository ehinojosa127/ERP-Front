import { computed, defineComponent, ref } from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'

export default defineComponent({
  name: 'VFileUpload',

  components: {
    VButton,
    VIcon,
  },

  props: {
    id: { type: String },
    label: { type: String },
    accept: { type: String, default: '.pdf,.jpg,.jpeg,.png,.webp' },
    hint: { type: String },
    disabled: { type: Boolean },
    error: { type: String },
    fileName: { type: String },
  },

  emits: ['change'],

  setup(props, { emit }) {
    const inputRef = ref<HTMLInputElement | null>(null)

    const hasFile = computed(() => Boolean(props.fileName))

    function openPicker(): void {
      if (props.disabled) {
        return
      }

      inputRef.value?.click()
    }

    function onChange(event: Event): void {
      const input = event.target as HTMLInputElement
      const file = input.files?.[0] ?? null
      emit('change', file)
    }

    function clearFile(): void {
      if (inputRef.value) {
        inputRef.value.value = ''
      }

      emit('change', null)
    }

    return {
      inputRef,
      hasFile,
      openPicker,
      onChange,
      clearFile,
    }
  },
})
