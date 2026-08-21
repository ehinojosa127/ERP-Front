import { computed, defineComponent, ref, type PropType } from 'vue'

import VIcon from '@/components/base/icon/VIcon.vue'

export default defineComponent({
  name: 'VInput',

  components: {
    VIcon,
  },

  props: {
    modelValue: { type: [String, Number] as PropType<string | number>, default: '' },
    label: { type: String },
    placeholder: { type: String },
    type: {
      type: String as PropType<
        'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url' | 'date'
      >,
      default: 'text',
    },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
    autocomplete: { type: String },
    error: { type: String },
    hint: { type: String },
    min: { type: [String, Number] as PropType<string | number> },
    max: { type: [String, Number] as PropType<string | number> },
    step: { type: [String, Number] as PropType<string | number> },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const hasError = computed(() => Boolean(props.error))
    const isPassword = computed(() => props.type === 'password')
    const isPasswordVisible = ref(false)

    const inputType = computed(() => {
      if (!isPassword.value) {
        return props.type
      }

      return isPasswordVisible.value ? 'text' : 'password'
    })

    function togglePasswordVisibility(): void {
      isPasswordVisible.value = !isPasswordVisible.value
    }

    function onInput(event: Event): void {
      emit('update:modelValue', (event.target as HTMLInputElement).value)
    }

    return {
      hasError,
      isPassword,
      isPasswordVisible,
      inputType,
      togglePasswordVisibility,
      onInput,
    }
  },
})
