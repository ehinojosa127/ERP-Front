// OCULTO_FACTURACION_ELECTRONICA: visibilidad centralizada; lógica electrónica conservada.
import { SHOW_ELECTRONIC_BILLING, isVisibleBillingKind } from '@/core/billing/constants/billing-visibility.constant'
import { computed, defineComponent, ref, watch, type PropType } from 'vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'
import { billing as billingComposable } from '@/composables/billing/billing.composable'
import {
  BILLING_DOCUMENT_KIND_LABELS,
  BILLING_DOCUMENT_STATUS_LABELS,
  BILLING_SUNAT_STATUS_LABELS,
  billingDocumentStatusBadge,
  billingSunatStatusBadge,
} from '@/core/billing/constants/billing-labels.constant'
import type {
  BillingCapabilityOption,
  BillingDocument,
} from '@/core/billing/entities/view/billing.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'
import { downloadAuthenticatedFile } from '@/utils/download.util'
import { normalizeError } from '@/utils/error-normalizer.util'

export interface OrderBillingSectionProps {
  orderId: number | null
  readonly?: boolean
}

export interface OrderBillingSectionEmits {
  updated: []
}

export default defineComponent({
  name: 'OrderBillingSection',

  components: {
    VAlert,
    VBadge,
    VButton,
    VModal,
    VSelect,
    FilePreviewModal,
  },

  props: {
    orderId: { type: Number as PropType<number | null>, required: true },
    readonly: { type: Boolean, default: false },
  },

  emits: ['updated'],

  setup(props, { emit }) {
  const { service, loadOrderBilling, orderBilling } = billingComposable()
  const isLoading = ref(false)
  const actionError = ref('')
  const isIssueOpen = ref(false)
  const isIssuing = ref(false)
  const capabilities = ref<BillingCapabilityOption[]>([])
  const selectedKind = ref('')
  const billingAvailable = ref(true)

  const info = computed(() => orderBilling.value)

  const activeDocument = computed<BillingDocument | null>(() => {
    const current = info.value

    if (!current) {
      return null
    }

    if (current.document && isVisibleBillingKind(current.document.documentType)) {
      return current.document
    }

    if (current.salesNote) {
      return current.salesNote
    }

    return null
  })

  const hasDocument = computed(() => activeDocument.value !== null)
  const isReadonly = computed(() => props.readonly === true)

  const documentTypeLabel = computed(() => {
    const doc = activeDocument.value

    if (!doc) {
      return 'Sin comprobante'
    }

    if (doc.internal) {
      return BILLING_DOCUMENT_KIND_LABELS.sales_note
    }

    return (
      BILLING_DOCUMENT_KIND_LABELS[doc.documentType] ?? doc.documentType
    )
  })

  async function refresh(): Promise<void> {
    if (!props.orderId) {
      return
    }

    isLoading.value = true
    actionError.value = ''

    try {
      await loadOrderBilling(props.orderId)
    } catch (error) {
      actionError.value = normalizeError(error).message
    } finally {
      isLoading.value = false
    }
  }

  async function loadCapabilities(): Promise<void> {
    if (!props.orderId) {
      return
    }

    try {
      const result = await service.getOrderCapabilities(props.orderId)
      capabilities.value = result.options.filter(option => isVisibleBillingKind(option.kind))
      billingAvailable.value = result.billingAvailable
      const firstEnabled = capabilities.value.find((option) => option.enabled)
      selectedKind.value = firstEnabled?.kind ?? capabilities.value[0]?.kind ?? ''
    } catch (error) {
      actionError.value = normalizeError(error).message
    }
  }

  async function openIssue(): Promise<void> {
    isIssueOpen.value = true
    await loadCapabilities()
  }

  async function issueDocument(): Promise<void> {
    // OCULTO_FACTURACION_ELECTRONICA: solo permitir seleccionar las capacidades visibles y habilitadas.
    if (!props.orderId || !capabilities.value.some(option => option.kind === selectedKind.value && option.enabled)) {
      return
    }

    isIssuing.value = true
    actionError.value = ''

    try {
      orderBilling.value = await service.issueOrderDocument(
        props.orderId,
        selectedKind.value,
      )
      isIssueOpen.value = false
      emit('updated')
    } catch (error) {
      actionError.value = normalizeError(error).message
    } finally {
      isIssuing.value = false
    }
  }

  async function download(kind: 'xml' | 'cdr'): Promise<void> {
    const doc = activeDocument.value

    if (!doc || doc.internal) {
      return
    }

    actionError.value = ''

    try {
      const url = service.downloadUrl(doc.id, kind)
      const extension = kind === 'xml' ? 'xml' : 'zip'
      await downloadAuthenticatedFile(
        url,
        `${doc.fullNumber ?? doc.id}.${extension}`,
      )
    } catch (error) {
      actionError.value = normalizeError(error).message
    }
  }

  const isPreviewOpen = ref(false)
  const previewUrl = ref('')
  const previewFilename = ref('comprobante.pdf')

  function previewPdf(): void {
    const doc = activeDocument.value

    if (!doc) {
      return
    }

    previewUrl.value = service.downloadUrl(doc.id, 'pdf')
    previewFilename.value = `${doc.fullNumber ?? doc.id}.pdf`
    isPreviewOpen.value = true
  }

  watch(
    () => props.orderId,
    (orderId) => {
      if (orderId) {
        void refresh()
      }
    },
    { immediate: true },
  )

  const kindOptions = computed(() =>
    capabilities.value.map((option) => ({
      label: option.enabled
        ? option.label
        : `${option.label} (${option.reason ?? 'No disponible'})`,
      value: option.kind,
      disabled: !option.enabled,
    })),
  )

  return {
    SHOW_ELECTRONIC_BILLING,
    info,
    activeDocument,
    hasDocument,
    isReadonly,
    documentTypeLabel,
    isLoading,
    actionError,
    isIssueOpen,
    isIssuing,
    selectedKind,
    billingAvailable,
    openIssue,
    issueDocument,
    download,
    previewPdf,
    isPreviewOpen,
    previewUrl,
    previewFilename,
    formatCurrency,
    formatDate,
    billingDocumentStatusBadge,
    billingSunatStatusBadge,
    BILLING_DOCUMENT_STATUS_LABELS,
    BILLING_SUNAT_STATUS_LABELS,
    issuePermission: PERMISSION_REQUIREMENTS.BILLING_ISSUE,
    pdfPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_PDF,
    xmlPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_XML,
    cdrPermission: PERMISSION_REQUIREMENTS.BILLING_DOWNLOAD_CDR,
    kindOptions,
  }
  },
})
