import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VPageLayout',

  props: {
    title: { type: String, required: true },
    description: { type: String },
  },
})
