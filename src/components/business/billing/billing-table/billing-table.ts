// OCULTO_FACTURACION_ELECTRONICA: visibilidad centralizada; lógica electrónica conservada.
import { SHOW_ELECTRONIC_BILLING } from '@/core/billing/constants/billing-visibility.constant'
import { computed, defineComponent, type PropType } from 'vue'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'
import { permissions } from '@/composables/auth/permissions.composable'
import {
  BILLING_DOCUMENT_KIND_LABELS,
  BILLING_DOCUMENT_STATUS_LABELS,
  BILLING_SUNAT_STATUS_LABELS,
  billingDocumentStatusBadge,
  billingSunatStatusBadge,
} from '@/core/billing/constants/billing-labels.constant'
import type { BillingDocument } from '@/core/billing/entities/view/billing.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'

export type BillingTableAction = 'retry' | 'consult' | 'cancel' | 'regenerate'

export interface BillingTableProps {
  documents: BillingDocument[]
  actionLoading?: BillingTableAction | null
  actionDocumentId?: string | null
}

export interface BillingTableEmits {
  view: [document: BillingDocument]
  retry: [document: BillingDocument]
  consult: [document: BillingDocument]
  cancel: [document: BillingDocument]
  regenerate: [document: BillingDocument]
}

export default defineComponent({
  name: 'BillingTable',

  components: {
    VBadge,
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    documents: { type: Array as PropType<BillingDocument[]>, required: true },
    actionLoading: {
      type: String as PropType<BillingTableAction | null>,
      default: null,
    },
    actionDocumentId: { type: String as PropType<string | null>, default: null },
  },

  emits: ['view', 'retry', 'consult', 'cancel', 'regenerate'],

  setup(props, { emit }) {
    const { hasPermissions } = permissions()

    const canViewDetail = computed(() =>
      hasPermissions(PERMISSION_REQUIREMENTS.BILLING_DETAIL),
    )

    function documentTypeLabel(document: BillingDocument): string {
      return (
        BILLING_DOCUMENT_KIND_LABELS[document.documentType] ??
        document.internalLabel ??
        document.documentType
      )
    }

    function documentStatusLabel(document: BillingDocument): string {
      const key = document.documentStatus ?? ''

      return (BILLING_DOCUMENT_STATUS_LABELS[key] ?? key) || '—'
    }

    function sunatStatusLabel(document: BillingDocument): string {
      if (document.internal) {
        return 'N/A'
      }

      const key = document.sunatStatus ?? ''

      return (BILLING_SUNAT_STATUS_LABELS[key] ?? key) || '—'
    }

    function isActionLoading(
      documentId: string,
      action: BillingTableAction,
    ): boolean {
      return (
        props.actionDocumentId === documentId && props.actionLoading === action
      )
    }

    function isBusy(documentId: string): boolean {
      return props.actionDocumentId === documentId && props.actionLoading != null
    }

    return {
    SHOW_ELECTRONIC_BILLING,
      formatCurrency,
      formatDate,
      documentTypeLabel,
      documentStatusLabel,
      sunatStatusLabel,
      billingDocumentStatusBadge,
      billingSunatStatusBadge,
      canViewDetail,
      detailPermission: PERMISSION_REQUIREMENTS.BILLING_DETAIL,
      retryPermission: PERMISSION_REQUIREMENTS.BILLING_RETRY,
      consultPermission: PERMISSION_REQUIREMENTS.BILLING_CONSULT,
      cancelPermission: PERMISSION_REQUIREMENTS.BILLING_CANCEL,
      regeneratePdfPermission: PERMISSION_REQUIREMENTS.BILLING_REGENERATE_PDF,
      isActionLoading,
      isBusy,
      emitView: (document: BillingDocument) => emit('view', document),
      emitRetry: (document: BillingDocument) => emit('retry', document),
      emitConsult: (document: BillingDocument) => emit('consult', document),
      emitCancel: (document: BillingDocument) => emit('cancel', document),
      emitRegenerate: (document: BillingDocument) =>
        emit('regenerate', document),
    }
  },
})
