import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VSwitch',

  props: {
    modelValue: { type: Boolean, default: false },
    label: { type: String },
    disabled: { type: Boolean, default: false },
    id: { type: String },
    name: { type: String },
  },

  emits: ['update:modelValue'],
})
