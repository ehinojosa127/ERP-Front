import { defineComponent } from 'vue'

import UsersModule from '@/components/business/users/user.vue'

export default defineComponent({
  name: 'UsersView',

  components: {
    UsersModule,
  },

  setup() {
    return {}
  },
})
