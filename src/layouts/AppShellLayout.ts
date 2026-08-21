import { defineComponent } from 'vue'
import { RouterView } from 'vue-router'

import AppSidebar from '@/layouts/components/AppSidebar.vue'
import AppTopBanner from '@/layouts/components/AppTopBanner.vue'

export default defineComponent({
  name: 'AppShellLayout',

  components: {
    AppSidebar,
    AppTopBanner,
    RouterView,
  },

  setup() {
    return {}
  },
})
