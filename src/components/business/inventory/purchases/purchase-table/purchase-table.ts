import {
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VColumnFilter from '@/components/base/table/VColumnFilter.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import type { Purchase } from '@/core/purchases/entities/view/purchase.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
} from '@/core/shared/enums/payment-status.enum'
import {
  PURCHASE_STATUS_BADGE,
  PURCHASE_STATUS_LABELS,
} from '@/core/shared/enums/purchase-status.enum'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'

import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'PurchaseTable',

  components: {
    VBadge,
    VButton,
    VIcon,
    VInput,
    VSelect,
    VColumnFilter,
    VTable,
    VTooltip,
  },

  props: {
    purchases: {
      type: Array as PropType<Purchase[]>,
      required: true,
    },
    supplier: {
      type: String,
      required: true,
    },
    supplierOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    supplierActive: {
      type: Boolean,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    statusOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    statusActive: {
      type: Boolean,
      required: true,
    },
    paymentStatus: {
      type: String,
      required: true,
    },
    paymentStatusOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    paymentStatusActive: {
      type: Boolean,
      required: true,
    },
    dateFrom: {
      type: String,
      required: true,
    },
    dateTo: {
      type: String,
      required: true,
    },
    dateActive: {
      type: Boolean,
      required: true,
    },
    minTotal: {
      type: String,
      required: true,
    },
    maxTotal: {
      type: String,
      required: true,
    },
    totalActive: {
      type: Boolean,
      required: true,
    },
  },

  emits: [
    'update:supplier',
    'update:status',
    'update:paymentStatus',
    'update:dateFrom',
    'update:dateTo',
    'update:minTotal',
    'update:maxTotal',
    'applyDate',
    'applyTotal',
    'clearSupplier',
    'clearStatus',
    'clearPaymentStatus',
    'clearDate',
    'clearTotal',
    'view',
    'manage',
  ],

  setup(_props, { emit }) {
    function supplierLabel(purchase: Purchase): string {
      return purchase.supplier ? supplierDisplayName(purchase.supplier) : '—'
    }

    return {
      formatCurrency,
      formatDate,
      supplierLabel,
      PURCHASE_STATUS_LABELS,
      PURCHASE_STATUS_BADGE,
      PAYMENT_STATUS_LABELS,
      PAYMENT_STATUS_BADGE,
      managePermission: PERMISSION_REQUIREMENTS.PURCHASES_ROW_ACTIONS,
      emit,
    }
  },
})
