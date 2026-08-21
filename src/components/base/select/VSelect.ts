import { computed, defineComponent, type PropType } from 'vue'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

export default defineComponent({
  name: 'VSelect',

  props: {
    modelValue: { type: [String, Number] as PropType<string | number>, default: '' },
    label: { type: String },
    placeholder: { type: String },
    options: { type: Array as PropType<readonly SelectOption[]>, required: true },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
    error: { type: String },
    hint: { type: String },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const hasError = computed(() => Boolean(props.error))

    function onChange(event: Event): void {
      emit('update:modelValue', (event.target as HTMLSelectElement).value)
    }

    return { hasError, onChange }
  },
})
