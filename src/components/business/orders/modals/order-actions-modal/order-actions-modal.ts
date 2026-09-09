import { computed, defineComponent, reactive, ref, watch, type PropType } from 'vue'
import VAutocomplete from '@/components/base/autocomplete/VAutocomplete.vue'
import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VFileUpload from '@/components/base/file-upload/VFileUpload.vue'
import VInput from '@/components/base/input/VInput.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VModal from '@/components/base/modal/VModal.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'
import PaymentHistoryList from '@/components/business/shared/payment-history-list/payment-history-list.vue'
import RegisterPaymentModal from '@/components/business/shared/register-payment-modal/register-payment-modal.vue'
import type { BillingDocumentOption } from '@/components/business/shared/register-payment-modal/register-payment-modal'
import { BillingService } from '@/core/billing/services/billing.service'
import { orders } from '@/composables/orders/orders.composable'
import type { RegisterPaymentPayload } from '@/core/shared/entities/payment.entity'
import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import type { Order } from '@/core/orders/entities/view/order.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { SHIPPING_AGENCIES } from '@/core/shared/enums/fulfillment-type.enum'
import {
  ORDER_STATUS,
  ORDER_STATUS_BADGE,
  ORDER_STATUS_LABELS,
  canTransitionOrderStatus,
} from '@/core/shared/enums/order-status.enum'
import {
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
} from '@/core/shared/enums/payment-status.enum'
import {
  SHIPMENT_STATUS_BADGE,
  SHIPMENT_STATUS_LABELS,
  nextShipmentStatus,
} from '@/core/shared/enums/shipment-status.enum'
import { PERU_DEPARTMENTS } from '@/constants/peru-departments.constant'
import { formatCurrency } from '@/utils/currency.util'
import {
  isValidDateInput,
  todayDateInputValue,
} from '@/utils/date-input.util'
import { normalizeError } from '@/utils/error-normalizer.util'
import { canPreviewFile } from '@/utils/preview.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface OrderActionsModalProps {
  modelValue: boolean
  order: Order | null
}

export interface OrderActionsModalEmits {
  'update:modelValue': [value: boolean]
  updated: []
}

interface ShipmentFormState {
  agency: string
  shipmentDate: string
  deliveryDate: string
  shippingKey: string
  destination: string
  agencyDestination: string
  receiptFile: File | null
  receiptFileLabel: string
}

interface ShipmentFieldErrors {
  agency?: string
  shipmentDate?: string
  shippingKey?: string
  destination?: string
  agencyDestination?: string
  receiptFile?: string
}

const SHIPPING_KEY_LENGTH = 4
const DIGITS_PATTERN = /^\d+$/

export default defineComponent({
  name: 'OrderActionsModal',

  components: {
    VAutocomplete,
    VBadge,
    VButton,
    VAlert,
    VFileUpload,
    VInput,
    VConfirmDialog,
    VModal,
    FilePreviewModal,
    PaymentHistoryList,
    RegisterPaymentModal,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    order: { type: Object as PropType<Order | null>, required: true },
  },

  emits: ['update:modelValue', 'updated'],

  setup(props, { emit }) {
  const {
    updateOrderStatus,
    createOrderPayment,
    deleteOrderPayment,
    updateShipmentStatus,
  } = orders()

  const actionError = ref('')
  const paymentError = ref('')
  const shipmentError = ref('')
  const isPaymentModalOpen = ref(false)
  const paymentBillingOptions = ref<BillingDocumentOption[]>([])
  const billingService = BillingService.getInstance()

  const suggestedPaymentConcept = computed(() => {
    const current = order.value
    if (!current?.details?.length) {
      return null
    }

    return current.details
      .map((detail) => `${detail.displayName} x${detail.quantity}`)
      .join(', ')
  })

  const isUpdatingStatus = ref(false)
  const isRegisteringPayment = ref(false)
  const isDeletingPayment = ref(false)
  const isShipFormOpen = ref(false)
  const isPrepareConfirmOpen = ref(false)
  const isCloseConfirmOpen = ref(false)
  const isAdvanceShipmentConfirmOpen = ref(false)
  const isDeletePaymentConfirmOpen = ref(false)
  const paymentIdToDelete = ref<number | null>(null)
  const shipmentFieldErrors = ref<ShipmentFieldErrors>({})
  const shipmentForm = reactive<ShipmentFormState>({
    agency: '',
    shipmentDate: todayDateInputValue(),
    deliveryDate: '',
    shippingKey: '',
    destination: '',
    agencyDestination: '',
    receiptFile: null,
    receiptFileLabel: '',
  })
  const isShipmentReceiptPreviewOpen = ref(false)

  const order = computed(() => props.order)

  const customerLabel = computed(() => {
    const current = order.value

    if (!current?.customer) {
      return '—'
    }

    return customerFullName(current.customer as Customer)
  })

  const canPrepare = computed(() => {
    const current = order.value

    return Boolean(
      current &&
        canTransitionOrderStatus(current.status, ORDER_STATUS.PREPARING),
    )
  })

  const canShip = computed(() => {
    const current = order.value

    return Boolean(
      current && canTransitionOrderStatus(current.status, ORDER_STATUS.SHIPPED),
    )
  })

  const canClose = computed(() => {
    const current = order.value

    // Solo se cierra con el pedido totalmente pagado (el backend revalida el saldo).
    return Boolean(
      current &&
        canTransitionOrderStatus(current.status, ORDER_STATUS.CLOSED) &&
        current.remainingAmount <= 0,
    )
  })

  const closeBlockedByPayment = computed(() => {
    const current = order.value

    return Boolean(
      current &&
        canTransitionOrderStatus(current.status, ORDER_STATUS.CLOSED) &&
        current.remainingAmount > 0,
    )
  })

  const nextShipment = computed(() => {
    const shipment = order.value?.shipment

    if (!shipment) {
      return null
    }

    return nextShipmentStatus(shipment.status)
  })

  const canAdvanceShipment = computed(() => {
    if (order.value?.status === ORDER_STATUS.CANCELLED) {
      return false
    }

    return nextShipment.value !== null
  })

  const advanceShipmentLabel = computed(() => {
    const next = nextShipment.value

    if (!next) {
      return ''
    }

    return `Avanzar a: ${SHIPMENT_STATUS_LABELS[next]}`
  })

  const canRegisterPayment = computed(() => {
    const current = order.value

    return Boolean(
      current &&
        current.remainingAmount > 0 &&
        current.status !== ORDER_STATUS.CLOSED &&
        current.status !== ORDER_STATUS.CANCELLED,
    )
  })

  const agencyOptions = [...SHIPPING_AGENCIES]
  const destinationOptions = [...PERU_DEPARTMENTS]

  function resetShipmentForm(): void {
    const customer = order.value?.customer

    shipmentForm.agency = ''
    shipmentForm.shipmentDate = todayDateInputValue()
    shipmentForm.deliveryDate = ''
    shipmentForm.shippingKey = ''
    shipmentForm.destination = customer?.city ?? ''
    shipmentForm.agencyDestination = customer?.agencyDestination ?? ''
    shipmentForm.receiptFile = null
    shipmentForm.receiptFileLabel = ''
    shipmentFieldErrors.value = {}
    shipmentError.value = ''
  }

  function onShipmentReceiptChange(file: File | null): void {
    shipmentForm.receiptFile = file
    shipmentForm.receiptFileLabel = file?.name ?? ''
    shipmentFieldErrors.value = {
      ...shipmentFieldErrors.value,
      receiptFile: undefined,
    }
  }

  const canPreviewShipmentReceipt = computed(() =>
    shipmentForm.receiptFile
      ? canPreviewFile(
          shipmentForm.receiptFile.name,
          shipmentForm.receiptFile.type,
        )
      : false,
  )

  function openShipForm(): void {
    resetShipmentForm()
    isShipFormOpen.value = true
  }

  function validateShipment(): boolean {
    const errors: ShipmentFieldErrors = {}
    const shippingKey = shipmentForm.shippingKey.trim()

    if (!shipmentForm.agency.trim()) {
      errors.agency = VALIDATION_MESSAGES.REQUIRED_FEM(FIELD_LABELS.AGENCY)
    }

    if (!isValidDateInput(shipmentForm.shipmentDate)) {
      errors.shipmentDate = VALIDATION_MESSAGES.REQUIRED_FEM(
        FIELD_LABELS.SHIPMENT_DATE,
      )
    }

    if (!shippingKey) {
      errors.shippingKey = VALIDATION_MESSAGES.REQUIRED_FEM(
        FIELD_LABELS.SHIPPING_KEY,
      )
    } else if (
      !DIGITS_PATTERN.test(shippingKey) ||
      shippingKey.length !== SHIPPING_KEY_LENGTH
    ) {
      errors.shippingKey = VALIDATION_MESSAGES.EXACT_DIGITS(
        FIELD_LABELS.SHIPPING_KEY,
        SHIPPING_KEY_LENGTH,
      )
    }

    if (!shipmentForm.destination.trim()) {
      errors.destination = VALIDATION_MESSAGES.REQUIRED(
        FIELD_LABELS.DESTINATION,
      )
    }

    if (!shipmentForm.agencyDestination.trim()) {
      errors.agencyDestination = VALIDATION_MESSAGES.REQUIRED_FEM(
        FIELD_LABELS.AGENCY_DESTINATION,
      )
    }

    shipmentFieldErrors.value = errors

    return Object.keys(errors).length === 0
  }

  function openPrepareConfirm(): void {
    if (isUpdatingStatus.value) {
      return
    }

    actionError.value = ''
    isPrepareConfirmOpen.value = true
  }

  async function prepareOrder(): Promise<void> {
    const current = order.value

    if (!current || isUpdatingStatus.value) {
      return
    }

    isUpdatingStatus.value = true
    actionError.value = ''

    try {
      await updateOrderStatus({
        id: current.id,
        status: ORDER_STATUS.PREPARING,
      })
      isPrepareConfirmOpen.value = false
      emit('updated')
    } catch (caught) {
      actionError.value = normalizeError(caught).message
      isPrepareConfirmOpen.value = false
    } finally {
      isUpdatingStatus.value = false
    }
  }

  async function confirmShip(): Promise<void> {
    const current = order.value

    if (!current || isUpdatingStatus.value || !validateShipment()) {
      return
    }

    isUpdatingStatus.value = true
    actionError.value = ''
    shipmentError.value = ''

    try {
      await updateOrderStatus({
        id: current.id,
        status: ORDER_STATUS.SHIPPED,
        shipment: {
          agency: shipmentForm.agency.trim(),
          shipmentDate: shipmentForm.shipmentDate,
          deliveryDate: shipmentForm.deliveryDate.trim() || null,
          shippingKey: shipmentForm.shippingKey.trim(),
          destination: shipmentForm.destination.trim(),
          agencyDestination: shipmentForm.agencyDestination.trim(),
          receiptFile: shipmentForm.receiptFile,
        },
      })
      isShipFormOpen.value = false
      emit('updated')
    } catch (caught) {
      const error = normalizeError(caught)
      shipmentError.value = error.message
      actionError.value = error.message
    } finally {
      isUpdatingStatus.value = false
    }
  }

  function openCloseConfirm(): void {
    if (isUpdatingStatus.value) {
      return
    }

    actionError.value = ''
    isCloseConfirmOpen.value = true
  }

  async function closeOrder(): Promise<void> {
    const current = order.value

    if (!current || isUpdatingStatus.value) {
      return
    }

    isUpdatingStatus.value = true
    actionError.value = ''

    try {
      await updateOrderStatus({
        id: current.id,
        status: ORDER_STATUS.CLOSED,
      })
      isCloseConfirmOpen.value = false
      emit('updated')
    } catch (caught) {
      actionError.value = normalizeError(caught).message
      isCloseConfirmOpen.value = false
    } finally {
      isUpdatingStatus.value = false
    }
  }

  function openAdvanceShipmentConfirm(): void {
    if (isUpdatingStatus.value || !nextShipment.value) {
      return
    }

    actionError.value = ''
    isAdvanceShipmentConfirmOpen.value = true
  }

  async function advanceShipment(): Promise<void> {
    const current = order.value
    const next = nextShipment.value

    if (!current || !next || isUpdatingStatus.value) {
      return
    }

    isUpdatingStatus.value = true
    actionError.value = ''

    try {
      await updateShipmentStatus({
        orderId: current.id,
        status: next,
      })
      isAdvanceShipmentConfirmOpen.value = false
      emit('updated')
    } catch (caught) {
      actionError.value = normalizeError(caught).message
      isAdvanceShipmentConfirmOpen.value = false
    } finally {
      isUpdatingStatus.value = false
    }
  }

  async function openPaymentModal(): Promise<void> {
    if (!canRegisterPayment.value || isRegisteringPayment.value) {
      return
    }

    paymentError.value = ''
    const current = order.value
    if (current) {
      try {
        const caps = await billingService.getOrderCapabilities(current.id)
        paymentBillingOptions.value = caps.options.map((option) => ({
          value: option.kind,
          label: option.label,
          disabled: !option.enabled,
        }))
      } catch {
        paymentBillingOptions.value = [
          { value: 'sales_note', label: 'Nota de venta' },
          { value: 'receipt', label: 'Boleta electrónica' },
          { value: 'invoice', label: 'Factura electrónica' },
        ]
      }
    }

    isPaymentModalOpen.value = true
  }

  async function registerPayment(payload: RegisterPaymentPayload): Promise<void> {
    const current = order.value

    if (!current || isRegisteringPayment.value) {
      return
    }

    paymentError.value = ''
    isRegisteringPayment.value = true

    try {
      await createOrderPayment({
        orderId: current.id,
        amount: payload.amount,
        paymentMethod: payload.paymentMethod,
        paymentDate: payload.paymentDate,
        operationNumber: payload.operationNumber,
        receiptFile: payload.receiptFile,
        concept: payload.concept,
        emitDocument: payload.emitDocument,
        documentKind: payload.documentKind,
        paymentCondition: payload.paymentCondition,
      })
      isPaymentModalOpen.value = false
      emit('updated')
    } catch (caught) {
      paymentError.value = normalizeError(caught).message
    } finally {
      isRegisteringPayment.value = false
    }
  }

  function openDeletePaymentConfirm(paymentId: number): void {
    if (isDeletingPayment.value) {
      return
    }

    actionError.value = ''
    paymentIdToDelete.value = paymentId
    isDeletePaymentConfirmOpen.value = true
  }

  async function removePayment(): Promise<void> {
    const current = order.value
    const paymentId = paymentIdToDelete.value

    if (!current || paymentId === null || isDeletingPayment.value) {
      return
    }

    isDeletingPayment.value = true
    actionError.value = ''

    try {
      await deleteOrderPayment({
        orderId: current.id,
        paymentId,
      })
      paymentIdToDelete.value = null
      isDeletePaymentConfirmOpen.value = false
      emit('updated')
    } catch (caught) {
      actionError.value = normalizeError(caught).message
      isDeletePaymentConfirmOpen.value = false
    } finally {
      isDeletingPayment.value = false
    }
  }

  const deletePaymentMessage = computed(() => {
    const current = order.value
    const paymentId = paymentIdToDelete.value

    if (!current || paymentId === null) {
      return '¿Deseas eliminar este pago?'
    }

    const payment = current.payments.find((item) => item.id === paymentId)
    const amountLabel = payment ? formatCurrency(payment.amount) : 'este pago'

    return `¿Deseas eliminar el pago de ${amountLabel}? Esta acción no se puede deshacer.`
  })

  const advanceShipmentMessage = computed(() => {
    const next = nextShipment.value

    if (!next) {
      return ''
    }

    return `Se actualizará el seguimiento de envío a «${SHIPMENT_STATUS_LABELS[next]}». ¿Deseas continuar?`
  })

  watch(
    () => props.modelValue,
    (isOpen) => {
      if (!isOpen) {
        return
      }

      actionError.value = ''
      paymentError.value = ''
      shipmentError.value = ''
      isPaymentModalOpen.value = false
      isShipFormOpen.value = false
      isPrepareConfirmOpen.value = false
      isCloseConfirmOpen.value = false
      isAdvanceShipmentConfirmOpen.value = false
      isDeletePaymentConfirmOpen.value = false
      paymentIdToDelete.value = null
      resetShipmentForm()
    },
  )

  return {
    order,
    customerLabel,
    actionError,
    paymentError,
    shipmentError,
    isPaymentModalOpen,
    paymentBillingOptions,
    suggestedPaymentConcept,
    shipmentForm,
    shipmentFieldErrors,
    onShipmentReceiptChange,
    canPreviewShipmentReceipt,
    isShipmentReceiptPreviewOpen,
    isUpdatingStatus,
    isRegisteringPayment,
    isDeletingPayment,
    isShipFormOpen,
    isPrepareConfirmOpen,
    isCloseConfirmOpen,
    isAdvanceShipmentConfirmOpen,
    isDeletePaymentConfirmOpen,
    deletePaymentMessage,
    advanceShipmentMessage,
    canPrepare,
    canShip,
    canClose,
    closeBlockedByPayment,
    canAdvanceShipment,
    advanceShipmentLabel,
    canRegisterPayment,
    agencyOptions,
    destinationOptions,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_BADGE,
    PAYMENT_STATUS_LABELS,
    PAYMENT_STATUS_BADGE,
    SHIPMENT_STATUS_LABELS,
    SHIPMENT_STATUS_BADGE,
    preparePermission: PERMISSION_REQUIREMENTS.ORDERS_UPDATE,
    shipPermission: PERMISSION_REQUIREMENTS.ORDERS_SHIP,
    closePermission: PERMISSION_REQUIREMENTS.ORDERS_CLOSE,
    shipmentPermission: PERMISSION_REQUIREMENTS.ORDERS_SHIPMENT_UPDATE,
    paymentsPermission: PERMISSION_REQUIREMENTS.ORDERS_PAYMENTS,
    formatCurrency,
    openPrepareConfirm,
    prepareOrder,
    openShipForm,
    confirmShip,
    openCloseConfirm,
    closeOrder,
    openAdvanceShipmentConfirm,
    advanceShipment,
    openPaymentModal,
    registerPayment,
    openDeletePaymentConfirm,
    removePayment,
    emit,
  }
  },
})
