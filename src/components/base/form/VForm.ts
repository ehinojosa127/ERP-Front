import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VForm',

  props: {
    submitting: { type: Boolean, default: false },
  },

  emits: ['submit'],

  setup(props, { emit }) {
    function handleSubmit(): void {
      if (props.submitting) {
        return
      }

      emit('submit')
    }

    return { handleSubmit }
  },
})
