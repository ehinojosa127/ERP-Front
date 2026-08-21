import { defineComponent } from 'vue'

export default defineComponent({
  name: 'VImagePlaceholder',

  props: {
    helperText: { type: String, default: 'Application illustration' },
    imageSrc: { type: String },
    imageAlt: { type: String, default: 'Application illustration' },
  },
})
