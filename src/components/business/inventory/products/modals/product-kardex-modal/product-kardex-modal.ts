import {
  computed,
  defineComponent,
  watch,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import VTable from '@/components/base/table/VTable.vue'

import type { Movement } from '@/core/movements/entities/view/movement.view'
import { MovementsService } from '@/core/movements/services/movements.service'
import type { Product } from '@/core/products/entities/view/product.view'
import { MOVEMENT_REFERENCE_TYPE_LABELS } from '@/core/shared/enums/movement-reference-type.enum'
import {
  MOVEMENT_TYPE_BADGE,
  MOVEMENT_TYPE_LABELS,
} from '@/core/shared/enums/movement-type.enum'

import { createPaginatedList } from '@/stores/shared/paginated-list'

import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'ProductKardexModal',

  components: {
    VBadge,
    VDataState,
    VModal,
    VPagination,
    VTable,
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
    const movementsService = MovementsService.getInstance()

    const list = createPaginatedList<Movement>((params) => {
      const productId = props.product?.id

      if (!productId) {
        return Promise.resolve({
          items: [],
          page: params.page,
          pageCount: 1,
          pageSize: params.perPage,
          total: 0,
        })
      }

      return movementsService.getMovements({
        page: params.page,
        perPage: params.perPage,
        productId,
      })
    })

    const title = computed(() => {
      const product = props.product

      if (!product) {
        return 'Kardex del producto'
      }

      return `Kardex · ${product.name}`
    })

    const subtitle = computed(() => {
      const product = props.product

      if (!product) {
        return ''
      }

      return `SKU ${product.sku} · Stock actual: ${product.stock}`
    })

    function typeLabel(type: Movement['type']): string {
      return MOVEMENT_TYPE_LABELS[type]
    }

    function typeBadge(type: Movement['type']): 'success' | 'danger' {
      return MOVEMENT_TYPE_BADGE[type]
    }

    function referenceLabel(movement: Movement): string {
      const typeText =
        MOVEMENT_REFERENCE_TYPE_LABELS[movement.referenceType] ??
        movement.referenceType

      return `${typeText} #${movement.referenceId}`
    }

    watch(
      () => props.modelValue,
      (isOpen) => {
        if (!isOpen || !props.product) {
          return
        }

        void list.reloadFromFirstPage()
      },
    )

    return {
      title,
      subtitle,
      movements: list.items,
      listStatus: list.status,
      errorMessage: list.errorMessage,
      currentPage: list.currentPage,
      totalPages: list.totalPages,
      totalItems: list.totalItems,
      setPage: list.setPage,
      reload: list.reload,
      formatCurrency,
      formatDate,
      typeLabel,
      typeBadge,
      referenceLabel,
    }
  },
})
