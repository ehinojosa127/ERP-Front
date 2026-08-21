import { computed, defineComponent, type PropType } from 'vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import VColumnFilter from '@/components/base/table/VColumnFilter.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'
import { permissions } from '@/composables/auth/permissions.composable'
import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import type { Order } from '@/core/orders/entities/view/order.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  ORDER_STATUS,
  ORDER_STATUS_BADGE,
  ORDER_STATUS_LABELS,
  isOrderCancellable,
  isOrderEditable,
} from '@/core/shared/enums/order-status.enum'
import {
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
} from '@/core/shared/enums/payment-status.enum'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'

export interface OrderTableProps {
  orders: Order[]
  customer: string
  customerOptions: SelectOption[]
  customerActive: boolean
  status: string
  statusOptions: SelectOption[]
  statusActive: boolean
  paymentStatus: string
  paymentStatusOptions: SelectOption[]
  paymentStatusActive: boolean
  dateFrom: string
  dateTo: string
  dateActive: boolean
  minTotal: string
  maxTotal: string
  totalActive: boolean
}

export interface OrderTableEmits {
  'update:customer': [value: string]
  'update:status': [value: string]
  'update:paymentStatus': [value: string]
  'update:dateFrom': [value: string]
  'update:dateTo': [value: string]
  'update:minTotal': [value: string]
  'update:maxTotal': [value: string]
  applyDate: []
  applyTotal: []
  clearCustomer: []
  clearStatus: []
  clearPaymentStatus: []
  clearDate: []
  clearTotal: []
  view: [order: Order]
  manage: [order: Order]
  edit: [order: Order]
  cancel: [order: Order]
}

export default defineComponent({
  name: 'OrderTable',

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
    orders: { type: Array as PropType<Order[]>, required: true },
    customer: { type: String, required: true },
    customerOptions: { type: Array as PropType<SelectOption[]>, required: true },
    customerActive: { type: Boolean, required: true },
    status: { type: String, required: true },
    statusOptions: { type: Array as PropType<SelectOption[]>, required: true },
    statusActive: { type: Boolean, required: true },
    paymentStatus: { type: String, required: true },
    paymentStatusOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    paymentStatusActive: { type: Boolean, required: true },
    dateFrom: { type: String, required: true },
    dateTo: { type: String, required: true },
    dateActive: { type: Boolean, required: true },
    minTotal: { type: String, required: true },
    maxTotal: { type: String, required: true },
    totalActive: { type: Boolean, required: true },
  },

  emits: [
    'update:customer',
    'update:status',
    'update:paymentStatus',
    'update:dateFrom',
    'update:dateTo',
    'update:minTotal',
    'update:maxTotal',
    'applyDate',
    'applyTotal',
    'clearCustomer',
    'clearStatus',
    'clearPaymentStatus',
    'clearDate',
    'clearTotal',
    'view',
    'manage',
    'edit',
    'cancel',
  ],

  setup(_props, { emit }) {
    const { hasPermissions } = permissions()

    const hasRowActions = computed(() =>
      hasPermissions(PERMISSION_REQUIREMENTS.ORDERS_ROW_ACTIONS),
    )

    function customerLabel(order: Order): string {
      if (!order.customer) {
        return '—'
      }

      return customerFullName(order.customer as Customer)
    }

    function canEdit(order: Order): boolean {
      return isOrderEditable(order.status)
    }

    function canManage(order: Order): boolean {
      return order.status !== ORDER_STATUS.CANCELLED
    }

    function canCancel(order: Order): boolean {
      return isOrderCancellable(order.status)
    }

    return {
      formatCurrency,
      formatDate,
      customerLabel,
      canEdit,
      canManage,
      canCancel,
      hasRowActions,
      updatePermission: PERMISSION_REQUIREMENTS.ORDERS_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.ORDERS_DELETE,
      ORDER_STATUS_LABELS,
      ORDER_STATUS_BADGE,
      PAYMENT_STATUS_LABELS,
      PAYMENT_STATUS_BADGE,
      emit,
    }
  },
})
