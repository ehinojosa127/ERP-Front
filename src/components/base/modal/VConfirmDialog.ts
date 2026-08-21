import { defineComponent } from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'

export default defineComponent({
  name: 'VConfirmDialog',

  components: {
    VButton,
    VModal,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    title: { type: String, default: 'Confirmar acción' },
    message: { type: String, required: true },
    confirmLabel: { type: String, default: 'Confirmar' },
    cancelLabel: { type: String, default: 'Cancelar' },
    destructive: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
  },

  emits: ['update:modelValue', 'confirm'],

  setup(_props, { emit }) {
    function cancel(): void {
      emit('update:modelValue', false)
    }

    return {
      cancel,
      emit,
    }
  },
})
