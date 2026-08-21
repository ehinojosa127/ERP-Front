import {
  computed,
  defineComponent,
  type PropType,
} from 'vue'

import VModal from '@/components/base/modal/VModal.vue'

import type { Product } from '@/core/products/entities/view/product.view'

import { formatCurrency } from '@/utils/currency.util'
import { displayValue, formatDateTime } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'ProductDetailModal',

  components: {
    VModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    product: {
      type: Object as PropType<Product | null>,
      required: true,
    },
  },

  emits: ['update:modelValue'],

  setup(props) {
    const rows = computed(() => {
      const product = props.product

      if (!product) {
        return []
      }

      return [
        { label: 'Nombre', value: product.name },
        { label: 'SKU', value: product.sku },
        { label: 'Categoría', value: product.category?.name ?? '—' },
        { label: 'Stock', value: String(product.stock) },
        { label: 'Precio de venta', value: formatCurrency(product.salePrice) },
        {
          label: 'Descripción',
          value: displayValue(product.description),
        },
        { label: 'Creado el', value: formatDateTime(product.createdAt) },
        { label: 'Actualizado el', value: formatDateTime(product.updatedAt) },
      ]
    })

    const details = computed(() => props.product?.details ?? [])

    return {
      rows,
      details,
    }
  },
})
