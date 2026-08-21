import { computed, defineComponent, type PropType } from 'vue'

export interface AutocompleteOption {
  label: string
  value: string
}

export default defineComponent({
  name: 'VAutocomplete',

  props: {
    modelValue: { type: String, default: '' },
    label: { type: String },
    placeholder: { type: String },
    options: {
      type: Array as PropType<readonly AutocompleteOption[] | readonly string[]>,
      required: true,
    },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
    error: { type: String },
    hint: { type: String },
    maxSuggestions: { type: Number, default: 8 },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const hasError = computed(() => Boolean(props.error))

    const datalistId = computed(
      () => `${props.id ?? props.name ?? 'autocomplete'}-options`,
    )

    const normalizedOptions = computed<AutocompleteOption[]>(() =>
      props.options.map((option) =>
        typeof option === 'string' ? { label: option, value: option } : option,
      ),
    )

    function onInput(event: Event): void {
      emit('update:modelValue', (event.target as HTMLInputElement).value)
    }

    return {
      hasError,
      datalistId,
      normalizedOptions,
      onInput,
    }
  },
})
