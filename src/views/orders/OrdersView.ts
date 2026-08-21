import { defineComponent } from 'vue'

import Order from '@/components/business/orders/order.vue'

export default defineComponent({
  name: 'OrdersView',

  components: {
    Order,
  },

  setup() {
    return {}
  },
})
