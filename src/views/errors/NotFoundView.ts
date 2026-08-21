import { defineComponent } from 'vue'
import { RouterLink } from 'vue-router'

import VButton from '@/components/base/button/VButton.vue'
import { ROUTES } from '@/router/routes.constants'

export default defineComponent({
  name: 'NotFoundView',

  components: {
    RouterLink,
    VButton,
  },

  setup() {
    return {
      ROUTES,
    }
  },
})
