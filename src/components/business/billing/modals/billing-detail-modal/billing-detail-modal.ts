// OCULTO_FACTURACION_ELECTRONICA: visibilidad centralizada; lógica electrónica conservada.
import { SHOW_ELECTRONIC_BILLING } from '@/core/billing/constants/billing-visibility.constant'
import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VTable from '@/components/base/table/VTable.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'
import { billing as billingComposable } from '@/composables/billing/billing.composable'
import {
  BILLING_DOCUMENT_KIND_LABELS,
  BILLING_DOCUMENT_STATUS_LABELS,
  BILLING_SUNAT_STATUS_LABELS,
  billingDocumentStatusBadge,
  billingSunatStatusBadge,
} from '@/core/billing/constants/billing-labels.constant'
import type { BillingDocument } from '@/core/billing/entities/view/billing.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { REQUEST_STATUS } from '@/core/shared/enums/request-status.enum'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'
import { downloadAuthenticatedFile } from '@/utils/download.util'
import { normalizeError } from '@/utils/error-normalizer.util'

export interface BillingDetailModalProps {
  modelValue: boolean
  documentId: string | null
}

export interface BillingDetailModalEmits {
  'update:modelValue': [value: boolean]
  updated: []
}

export default defineComponent({
  name: 'BillingDetailModal',

  components: {
    VAlert,
    VBadge,
    VButton,
    VDataState,
    VModal,
    VTable,
    FilePreviewModal,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    documentId: { type: String as PropType<string | null>, required: true },
  },

  emits: ['update:modelValue', 'updated'],

  setup(props, { emit }) {
  const { service } = billingComposable()
  const document = ref<BillingDocument | null>(null)
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
  const actionError = ref('')
  const isPreviewOpen = ref(false)
  const previewUrl = ref('')
  const previewFilename = ref('comprobante.pdf')

  const viewStatus = computed(() => {
    if (status.value === 'loading') {
      return REQUEST_STATUS.LOADING
    }

    if (status.value === 'error') {
      return REQUEST_STATUS.ERROR
    }

    return REQUEST_STATUS.SUCCESS
  })

  const documentTypeLabel = computed(() => {
    if (!document.value) {
      return '—'
    }

    if (document.value.internal) {
      return (
        document.value.internalLabel ??
        BILLING_DOCUMENT_KIND_LABELS.sales_note
      )
    }

    return (
      BILLING_DOCUMENT_KIND_LABELS[document.value.documentType] ??
      document.value.documentType
    )
  })

  async function loadDocument(): Promise<void> {
    if (!props.documentId) {
      document.value = null
      return
    }

    status.value = 'loading'
    actionError.value = ''

    try {
      document.value = await service.getDocument(props.documentId)
      status.value = 'success'
    } catch (error) {
      status.value = 'error'
      actionError.value = normalizeError(error).message
    }
  }

  async function download(kind: 'pdf' | 'xml' | 'cdr'): Promise<void> {
    if (!document.value) {
      return
    }

    actionError.value = ''

    try {
      const url = service.downloadUrl(document.value.id, kind)
      const extension = kind === 'pdf' ? 'pdf' : kind === 'xml' ? 'xml' : 'zip'
      const filename = `${document.value.fullNumber ?? document.value.id}.${extension}`
      await downloadAuthenticatedFile(url, filename)
    } catch (error) {
      actionError.value = normalizeError(error).message
    }
  }

  function previewPdf(): void {
    if (!document.value) {
      return
    }

    previewUrl.value = service.downloadUrl(document.value.id, 'pdf')
    previewFilename.value = `${document.value.fullNumber ?? document.value.id}.pdf`
    isPreviewOpen.value = true
  }

  function close(): void {
    emit('update:modelValue', false)
  }

  watch(
    () => [props.modelValue, props.documentId] as const,
    ([isOpen]) => {
      if (!isOpen) {
        return
      }

      void loadDocument()
    },
    { immediate: true },
  )

  return {
    SHOW_ELECTRONIC_BILLING,
    document,
    actionError,
    viewStatus,
    documentTypeLabel,
    download,
    previewPdf,
    isPreviewOpen,
    previewUrl,
    previewFilename,
    close,
    formatCurrency,
    formatDate,
    billingDocumentStatusBadge,
    billingSunatStatusBadge,
    BILLING_DOCUMENT_STATUS_LABELS,
    BILLING_SUNAT_STATUS_LABELS,
    pdfPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_PDF,
    xmlPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_XML,
    cdrPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_CDR,
    emit,
  }
  },
})
