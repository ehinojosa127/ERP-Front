import {
  defineComponent,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VColumnFilter from '@/components/base/table/VColumnFilter.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { Product } from '@/core/products/entities/view/product.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { formatCurrency } from '@/utils/currency.util'

export default defineComponent({
  name: 'ProductTable',

  components: {
    VButton,
    VIcon,
    VInput,
    VSelect,
    VColumnFilter,
    VTable,
    VTooltip,
  },

  props: {
    products: {
      type: Array as PropType<Product[]>,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    categoryOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    categoryActive: {
      type: Boolean,
      required: true,
    },
    minPrice: {
      type: String,
      required: true,
    },
    maxPrice: {
      type: String,
      required: true,
    },
    priceActive: {
      type: Boolean,
      required: true,
    },
  },

  emits: [
    'update:category',
    'update:minPrice',
    'update:maxPrice',
    'applyPrice',
    'clearCategory',
    'clearPrice',
    'view',
    'kardex',
    'edit',
    'delete',
  ],

  setup(_props, { emit }) {
    return {
      formatCurrency,
      updatePermission: PERMISSION_REQUIREMENTS.PRODUCTS_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.PRODUCTS_DELETE,
      kardexPermission: PERMISSION_REQUIREMENTS.MOVEMENTS_VIEW,
      emit,
    }
  },
})
