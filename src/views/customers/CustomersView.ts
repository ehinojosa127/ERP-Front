import { defineComponent } from 'vue'

import CustomersModule from '@/components/business/customers/customer.vue'

export default defineComponent({
  name: 'CustomersView',

  components: {
    CustomersModule,
  },

  setup() {
    return {}
  },
})
