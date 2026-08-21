import {
  computed,
  defineComponent,
  ref,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VTable from '@/components/base/table/VTable.vue'

import PaymentHistoryList from '@/components/business/shared/payment-history-list/payment-history-list.vue'

import type { Purchase } from '@/core/purchases/entities/view/purchase.view'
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
import { downloadAuthenticatedFile } from '@/utils/download.util'
import { canPreviewFile } from '@/utils/preview.util'
import { purchaseDocumentFileUrl } from '@/utils/purchase-document.util'

export default defineComponent({
  name: 'PurchaseDetailModal',

  components: {
    VBadge,
    VButton,
    FilePreviewModal,
    VModal,
    VTable,
    PaymentHistoryList,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    purchase: {
      type: Object as PropType<Purchase | null>,
      required: true,
    },
  },

  emits: ['update:modelValue'],

  setup(props) {
    const purchase = computed(() => props.purchase)

    const supplierLabel = computed(() => {
      const current = purchase.value

      if (!current?.supplier) {
        return '—'
      }

      return supplierDisplayName(current.supplier)
    })

    const isPreviewOpen = ref(false)

    const documentFilename = computed(
      () => purchase.value?.document?.fileName ?? 'comprobante-proveedor',
    )

    const canPreviewDocument = computed(() => {
      const document = purchase.value?.document
      if (!document?.hasFile || !document.fileName) {
        return false
      }

      return canPreviewFile(document.fileName, document.fileMime)
    })

    function openDocumentPreview(): void {
      isPreviewOpen.value = true
    }

    async function downloadDocument(): Promise<void> {
      if (!purchase.value?.document?.hasFile) {
        return
      }

      await downloadAuthenticatedFile(
        purchaseDocumentFileUrl(purchase.value.id),
        documentFilename.value,
      )
    }

    return {
      purchase,
      supplierLabel,
      PURCHASE_STATUS_LABELS,
      PURCHASE_STATUS_BADGE,
      PAYMENT_STATUS_LABELS,
      PAYMENT_STATUS_BADGE,
      formatCurrency,
      formatDate,
      isPreviewOpen,
      documentFilename,
      canPreviewDocument,
      openDocumentPreview,
      downloadDocument,
      purchaseDocumentFileUrl,
    }
  },
})
