import {
  defineComponent,
  ref,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'

import {
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from '@/core/shared/enums/payment-method.enum'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'
import { downloadAuthenticatedFile } from '@/utils/download.util'
import { canPreviewFile } from '@/utils/preview.util'
import {
  orderPaymentReceiptUrl,
  purchasePaymentReceiptUrl,
} from '@/utils/payment-receipt.util'

export interface PaymentHistoryEntry {
  id: number
  amount: number
  concept?: string | null
  paymentMethod: PaymentMethod
  paymentDate: string
  operationNumber: string | null
  receiptFileName: string | null
  hasReceipt: boolean
  billingFullNumber?: string | null
  billingDocumentKind?: string | null
  createdAt: string | null
  createdByUsername?: string | null
}

export default defineComponent({
  name: 'PaymentHistoryList',

  components: {
    VButton,
    VIcon,
    FilePreviewModal,
  },

  props: {
    payments: {
      type: Array as PropType<PaymentHistoryEntry[]>,
      required: true,
    },
    entityType: {
      type: String as PropType<'order' | 'purchase'>,
      required: true,
    },
    entityId: {
      type: Number,
      required: true,
    },
    canDelete: {
      type: Boolean,
      default: false,
    },
    deleting: {
      type: Boolean,
      default: false,
    },
  },

  emits: ['delete'],

  setup(props, { emit }) {
    const isPreviewOpen = ref(false)
    const previewUrl = ref('')
    const previewFilename = ref('comprobante')

    function receiptUrl(payment: PaymentHistoryEntry): string {
      return props.entityType === 'order'
        ? orderPaymentReceiptUrl(props.entityId, payment.id)
        : purchasePaymentReceiptUrl(props.entityId, payment.id)
    }

    function canPreview(payment: PaymentHistoryEntry): boolean {
      if (!payment.hasReceipt || !payment.receiptFileName) {
        return false
      }

      return canPreviewFile(payment.receiptFileName, null)
    }

    function openPreview(payment: PaymentHistoryEntry): void {
      previewUrl.value = receiptUrl(payment)
      isPreviewOpen.value = true
    }

    async function downloadReceipt(payment: PaymentHistoryEntry): Promise<void> {
      await downloadAuthenticatedFile(
        receiptUrl(payment),
        payment.receiptFileName ?? 'comprobante-pago',
      )
    }

    function openPreviewFor(payment: PaymentHistoryEntry): void {
      previewFilename.value = payment.receiptFileName ?? 'comprobante'
      openPreview(payment)
    }

    return {
      emit,
      isPreviewOpen,
      previewUrl,
      previewFilename,
      canPreview,
      downloadReceipt,
      openPreviewFor,
      formatCurrency,
      formatDate,
      PAYMENT_METHOD_LABELS,
    }
  },
})
