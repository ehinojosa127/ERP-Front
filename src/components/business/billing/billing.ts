// OCULTO_FACTURACION_ELECTRONICA: visibilidad centralizada; lógica electrónica conservada.
import { SHOW_ELECTRONIC_BILLING, isVisibleBillingKind } from '@/core/billing/constants/billing-visibility.constant'
import { computed, defineComponent, onMounted, ref } from 'vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VButton from '@/components/base/button/VButton.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VInput from '@/components/base/input/VInput.vue'
import VPageLayout from '@/components/base/layout/VPageLayout.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import BillingDetailModal from '@/components/business/billing/modals/billing-detail-modal/billing-detail-modal.vue'
import BillingTable from '@/components/business/billing/billing-table/billing-table.vue'
import { billing as billingComposable } from '@/composables/billing/billing.composable'
import {
  BILLING_DOCUMENT_KIND_LABELS,
  BILLING_DOCUMENT_STATUS_LABELS,
  BILLING_SUNAT_STATUS_LABELS,
} from '@/core/billing/constants/billing-labels.constant'
import type { BillingTableAction } from '@/components/business/billing/billing-table/billing-table'
import type { BillingDocument } from '@/core/billing/entities/view/billing.view'
import type { BillingPdfTemplateOption } from '@/core/billing/entities/view/pdf-template.view'
import { REQUEST_STATUS } from '@/core/shared/enums/request-status.enum'
import { FIRST_PAGE } from '@/core/shared/constants/pagination.constant'
import { normalizeError } from '@/utils/error-normalizer.util'

const DOCUMENT_TYPE_FILTER_ALL = 'all'
const STATUS_FILTER_ALL = 'all'

export default defineComponent({
  name: 'Billing',

  components: {
    VAlert,
    VButton,
    VDataState,
    VInput,
    VPageLayout,
    VConfirmDialog,
    VModal,
    VPagination,
    VSelect,
    BillingDetailModal,
    BillingTable,
  },

  setup() {
  const {
    documents,
    errorMessage,
    status,
    currentPage,
    totalPages,
    totalItems,
    searchTerm,
    fetchDocuments,
    setPage: setComposablePage,
    service,
  } = billingComposable()

  const search = ref('')
  const documentType = ref(SHOW_ELECTRONIC_BILLING ? DOCUMENT_TYPE_FILTER_ALL : 'sales_note')
  const documentStatus = ref(STATUS_FILTER_ALL)
  const sunatStatus = ref(STATUS_FILTER_ALL)
  const isDetailOpen = ref(false)
  const selectedId = ref<string | null>(null)
  const actionMessage = ref('')
  const actionError = ref('')
  const actionLoading = ref<BillingTableAction | null>(null)
  const actionDocumentId = ref<string | null>(null)
  const isCancelOpen = ref(false)
  const cancelTarget = ref<BillingDocument | null>(null)
  const cancelReason = ref('')
  const isRegenerateOpen = ref(false)
  const isRegenerating = ref(false)
  const regenerateTarget = ref<BillingDocument | null>(null)
  const regenerateTemplates = ref<BillingPdfTemplateOption[]>([])
  const selectedRegenerateTemplate = ref('')

  const regenerateTemplateOptions = computed(() =>
    regenerateTemplates.value.map((item) => ({
      value: item.code,
      label: item.selected ? `${item.name} (actual)` : item.name,
    })),
  )

  const documentTypeOptions = computed<SelectOption[]>(() => [
    ...(SHOW_ELECTRONIC_BILLING ? [{ label: 'Todos los tipos', value: DOCUMENT_TYPE_FILTER_ALL }] : []),
    ...Object.entries(BILLING_DOCUMENT_KIND_LABELS).filter(([kind]) => isVisibleBillingKind(kind)).map(([value, label]) => ({
      label,
      value,
    })),
  ])

  const documentStatusOptions = computed<SelectOption[]>(() => [
    { label: 'Todos los estados', value: STATUS_FILTER_ALL },
    ...Object.entries(BILLING_DOCUMENT_STATUS_LABELS).filter(([status]) => SHOW_ELECTRONIC_BILLING || status === 'issued').map(([value, label]) => ({
      label,
      value,
    })),
  ])

  const sunatStatusOptions = computed<SelectOption[]>(() => [
    { label: 'Todos SUNAT', value: STATUS_FILTER_ALL },
    ...Object.entries(BILLING_SUNAT_STATUS_LABELS).map(([value, label]) => ({
      label,
      value,
    })),
  ])

  const listStatus = computed(() => {
    if (status.value === 'loading') {
      return REQUEST_STATUS.LOADING
    }

    if (status.value === 'error') {
      return REQUEST_STATUS.ERROR
    }

    if (documents.value.length === 0) {
      return REQUEST_STATUS.EMPTY
    }

    return REQUEST_STATUS.SUCCESS
  })

  async function loadList(page = currentPage.value): Promise<void> {
    currentPage.value = page
    searchTerm.value = search.value.trim()
    await fetchDocuments({
      page,
      search: searchTerm.value,
      documentType:
        !SHOW_ELECTRONIC_BILLING
          ? 'sales_note'
          : documentType.value === DOCUMENT_TYPE_FILTER_ALL ? undefined : documentType.value,
      documentStatus:
        documentStatus.value === STATUS_FILTER_ALL
          ? undefined
          : documentStatus.value,
      sunatStatus:
        sunatStatus.value === STATUS_FILTER_ALL
          ? undefined
          : sunatStatus.value,
    })
  }

  async function applyFilters(): Promise<void> {
    await loadList(FIRST_PAGE)
  }

  async function clearFilters(): Promise<void> {
    search.value = ''
    documentType.value = SHOW_ELECTRONIC_BILLING ? DOCUMENT_TYPE_FILTER_ALL : 'sales_note'
    documentStatus.value = STATUS_FILTER_ALL
    sunatStatus.value = STATUS_FILTER_ALL
    await loadList(FIRST_PAGE)
  }

  async function setPage(page: number): Promise<void> {
    setComposablePage?.(page)
    await loadList(page)
  }

  function openDetail(document: BillingDocument): void {
    selectedId.value = document.id
    isDetailOpen.value = true
  }

  function replaceDocument(updated: BillingDocument): void {
    const index = documents.value.findIndex((item) => item.id === updated.id)
    if (index >= 0) {
      documents.value[index] = updated
    }
  }

  async function runDocumentAction(
    document: BillingDocument,
    action: BillingTableAction,
    runner: () => Promise<BillingDocument>,
    successMessage: string,
  ): Promise<void> {
    actionLoading.value = action
    actionDocumentId.value = document.id
    actionError.value = ''
    actionMessage.value = ''

    try {
      const updated = await runner()
      replaceDocument(updated)
      actionMessage.value = successMessage
    } catch (error) {
      actionError.value = normalizeError(error).message
    } finally {
      actionLoading.value = null
      actionDocumentId.value = null
    }
  }

  async function retryDocument(document: BillingDocument): Promise<void> {
    await runDocumentAction(
      document,
      'retry',
      () => service.retryDocument(document.id),
      `Reintento enviado para ${document.fullNumber ?? document.id}.`,
    )
  }

  async function consultDocument(document: BillingDocument): Promise<void> {
    await runDocumentAction(
      document,
      'consult',
      () => service.consultDocument(document.id),
      `Estado SUNAT actualizado para ${document.fullNumber ?? document.id}.`,
    )
  }

  function requestCancel(document: BillingDocument): void {
    cancelTarget.value = document
    cancelReason.value = ''
    actionError.value = ''
    isCancelOpen.value = true
  }

  async function confirmCancel(): Promise<void> {
    const target = cancelTarget.value
    if (!target) {
      return
    }

    const reason = cancelReason.value.trim()
    if (reason.length < 3) {
      actionError.value = 'Indica un motivo de baja de al menos 3 caracteres.'
      return
    }

    await runDocumentAction(
      target,
      'cancel',
      () => service.cancelDocument(target.id, reason),
      `Baja registrada para ${target.fullNumber ?? target.id}.`,
    )

    if (!actionError.value) {
      isCancelOpen.value = false
      cancelTarget.value = null
      cancelReason.value = ''
    }
  }

  function closeCancelDialog(): void {
    isCancelOpen.value = false
    cancelTarget.value = null
    cancelReason.value = ''
  }

  async function requestRegenerate(document: BillingDocument): Promise<void> {
    regenerateTarget.value = document
    actionError.value = ''
    isRegenerateOpen.value = true

    try {
      regenerateTemplates.value = await service.listPdfTemplates()
      const selected = regenerateTemplates.value.find((option) => option.selected)
      selectedRegenerateTemplate.value =
        selected?.code ?? regenerateTemplates.value[0]?.code ?? 'DEFAULT'
    } catch (error) {
      actionError.value = normalizeError(error).message
      isRegenerateOpen.value = false
      regenerateTarget.value = null
    }
  }

  async function confirmRegenerate(): Promise<void> {
    const target = regenerateTarget.value
    if (!target) {
      return
    }

    isRegenerating.value = true
    actionLoading.value = 'regenerate'
    actionDocumentId.value = target.id
    actionError.value = ''

    try {
      await service.regeneratePdf(target.id, selectedRegenerateTemplate.value)
      actionMessage.value = `PDF regenerado para ${target.fullNumber ?? target.id}.`
      isRegenerateOpen.value = false
      regenerateTarget.value = null
    } catch (error) {
      actionError.value = normalizeError(error).message
    } finally {
      isRegenerating.value = false
      actionLoading.value = null
      actionDocumentId.value = null
    }
  }

  function closeRegenerateDialog(): void {
    isRegenerateOpen.value = false
    regenerateTarget.value = null
  }

  function onCancelDialogModelValue(open: boolean): void {
    if (!open) {
      closeCancelDialog()
    }
  }

  function onRegenerateDialogModelValue(open: boolean): void {
    if (!open) {
      closeRegenerateDialog()
    }
  }

  onMounted(() => {
    void loadList()
  })

  return {
    SHOW_ELECTRONIC_BILLING,
    documents,
    errorMessage,
    listStatus,
    search,
    documentType,
    documentStatus,
    sunatStatus,
    documentTypeOptions,
    documentStatusOptions,
    sunatStatusOptions,
    currentPage,
    totalPages,
    totalItems,
    isDetailOpen,
    selectedId,
    actionMessage,
    actionError,
    actionLoading,
    actionDocumentId,
    isCancelOpen,
    cancelTarget,
    cancelReason,
    fetchDocuments: loadList,
    applyFilters,
    clearFilters,
    setPage,
    openDetail,
    retryDocument,
    consultDocument,
    requestCancel,
    confirmCancel,
    closeCancelDialog,
    onCancelDialogModelValue,
    isRegenerateOpen,
    isRegenerating,
    regenerateTarget,
    regenerateTemplates,
    regenerateTemplateOptions,
    selectedRegenerateTemplate,
    requestRegenerate,
    confirmRegenerate,
    closeRegenerateDialog,
    onRegenerateDialogModelValue,
  }
  },
})
