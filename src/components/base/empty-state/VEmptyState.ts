import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VEmptyState',

  props: {
    title: { type: String, default: 'Sin información disponible' },
    description: { type: String },
  },
})
