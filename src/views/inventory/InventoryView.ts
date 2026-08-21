import { defineComponent } from 'vue'

import InventoryModule from '@/components/business/inventory/inventory.vue'

export default defineComponent({
  name: 'InventoryView',

  components: {
    InventoryModule,
  },

  setup() {
    return {}
  },
})
