import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VCheckbox',

  props: {
    modelValue: { type: Boolean, default: false },
    label: { type: String },
    disabled: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
  },

  emits: ['update:modelValue'],

  setup(_props, { emit }) {
    function onChange(event: Event): void {
      emit(
        'update:modelValue',
        (event.target as HTMLInputElement).checked,
      )
    }

    return { onChange }
  },
})
