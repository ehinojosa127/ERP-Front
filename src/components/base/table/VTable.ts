import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VTable',

  props: {
    striped: { type: Boolean, default: false },
    hoverable: { type: Boolean, default: false },
    contentSized: { type: Boolean, default: false },
  },
})
