import { computed, defineComponent, ref, type PropType } from 'vue'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VTable from '@/components/base/table/VTable.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'
import PaymentHistoryList from '@/components/business/shared/payment-history-list/payment-history-list.vue'
import OrderBillingSection from '@/components/business/orders/order-billing-section/order-billing-section.vue'
import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import type { Order } from '@/core/orders/entities/view/order.view'
import {
  FULFILLMENT_TYPE_LABELS,
} from '@/core/shared/enums/fulfillment-type.enum'
import {
  ORDER_STATUS,
  ORDER_STATUS_BADGE,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from '@/core/shared/enums/order-status.enum'
import {
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
} from '@/core/shared/enums/payment-status.enum'
import {
  SHIPMENT_STATUS_BADGE,
  SHIPMENT_STATUS_FLOW,
  SHIPMENT_STATUS_LABELS,
  type ShipmentStatus,
} from '@/core/shared/enums/shipment-status.enum'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'
import { downloadAuthenticatedFile } from '@/utils/download.util'
import { canPreviewFile } from '@/utils/preview.util'
import { orderShipmentReceiptUrl } from '@/utils/payment-receipt.util'

export interface OrderDetailModalProps {
  modelValue: boolean
  order: Order | null
}

export interface OrderDetailModalEmits {
  'update:modelValue': [value: boolean]
}

export default defineComponent({
  name: 'OrderDetailModal',

  components: {
    VBadge,
    VButton,
    VModal,
    VTable,
    FilePreviewModal,
    PaymentHistoryList,
    OrderBillingSection,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    order: { type: Object as PropType<Order | null>, required: true },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const order = computed(() => props.order)
    const isShipmentReceiptPreviewOpen = ref(false)
    const shipmentReceiptPreviewUrl = ref('')
    const shipmentReceiptPreviewFilename = ref('comprobante-envio')

    const customerLabel = computed(() => {
      const current = order.value

      if (!current?.customer) {
        return '—'
      }

      return customerFullName(current.customer as Customer)
    })

    const isCancelled = computed(
      () => order.value?.status === ORDER_STATUS.CANCELLED,
    )

    const canPreviewShipmentReceipt = computed(() => {
      const shipment = order.value?.shipment
      if (!shipment?.hasReceipt || !shipment.receiptFileName) {
        return false
      }

      return canPreviewFile(shipment.receiptFileName, null)
    })

    function openShipmentReceiptPreview(): void {
      const current = order.value
      if (!current?.shipment?.hasReceipt) {
        return
      }

      shipmentReceiptPreviewUrl.value = orderShipmentReceiptUrl(current.id)
      shipmentReceiptPreviewFilename.value =
        current.shipment.receiptFileName ?? 'comprobante-envio'
      isShipmentReceiptPreviewOpen.value = true
    }

    async function downloadShipmentReceipt(): Promise<void> {
      const current = order.value
      if (!current?.shipment?.hasReceipt) {
        return
      }

      await downloadAuthenticatedFile(
        orderShipmentReceiptUrl(current.id),
        current.shipment.receiptFileName ?? 'comprobante-envio',
      )
    }

    function orderStatusStepState(
      status: OrderStatus,
    ): 'done' | 'current' | 'upcoming' {
      const current = order.value

      if (!current) {
        return 'upcoming'
      }

      const currentIndex = ORDER_STATUS_FLOW.indexOf(current.status)
      const stepIndex = ORDER_STATUS_FLOW.indexOf(status)

      if (stepIndex < currentIndex) {
        return 'done'
      }

      if (stepIndex === currentIndex) {
        return 'current'
      }

      return 'upcoming'
    }

    function shipmentStatusStepState(
      status: ShipmentStatus,
    ): 'done' | 'current' | 'upcoming' {
      const shipment = order.value?.shipment

      if (!shipment) {
        return 'upcoming'
      }

      const currentIndex = SHIPMENT_STATUS_FLOW.indexOf(shipment.status)
      const stepIndex = SHIPMENT_STATUS_FLOW.indexOf(status)

      if (stepIndex < currentIndex) {
        return 'done'
      }

      if (stepIndex === currentIndex) {
        return 'current'
      }

      return 'upcoming'
    }

    function detailSupplierLabel(
      supplier: Order['details'][number]['supplier'],
    ): string {
      if (!supplier) {
        return '—'
      }

      return supplierDisplayName(supplier)
    }

    function detailSkuLabel(detail: Order['details'][number]): string {
      return detail.product?.sku ?? ''
    }

    function detailAttributesLabel(detail: Order['details'][number]): string {
      const product = detail.product

      if (!product || product.details.length === 0) {
        return ''
      }

      return product.details
        .map((item) => {
          const name = item.attribute?.name ?? 'Atributo'

          return `${name}: ${item.value}`
        })
        .join(' · ')
    }

    return {
      emit,
      order,
      customerLabel,
      isCancelled,
      canPreviewShipmentReceipt,
      isShipmentReceiptPreviewOpen,
      shipmentReceiptPreviewUrl,
      shipmentReceiptPreviewFilename,
      openShipmentReceiptPreview,
      downloadShipmentReceipt,
      orderStatusStepState,
      shipmentStatusStepState,
      detailSupplierLabel,
      detailSkuLabel,
      detailAttributesLabel,
      ORDER_STATUS_FLOW,
      ORDER_STATUS_LABELS,
      ORDER_STATUS_BADGE,
      SHIPMENT_STATUS_FLOW,
      SHIPMENT_STATUS_LABELS,
      SHIPMENT_STATUS_BADGE,
      PAYMENT_STATUS_LABELS,
      PAYMENT_STATUS_BADGE,
      FULFILLMENT_TYPE_LABELS,
      formatCurrency,
      formatDate,
    }
  },
})
