import { computed, defineComponent } from 'vue'

export default defineComponent({
  name: 'VTextarea',

  props: {
    modelValue: { type: String, default: '' },
    label: { type: String },
    placeholder: { type: String },
    rows: { type: Number, default: 4 },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
    error: { type: String },
    hint: { type: String },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const hasError = computed(() => Boolean(props.error))

    function onInput(event: Event): void {
      emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
    }

    return { hasError, onInput }
  },
})
