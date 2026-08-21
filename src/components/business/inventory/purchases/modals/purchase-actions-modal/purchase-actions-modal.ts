import {
  computed,
  defineComponent,
  ref,
  watch,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VInput from '@/components/base/input/VInput.vue'
import VConfirmDialog from '@/components/base/modal/VConfirmDialog.vue'
import VModal from '@/components/base/modal/VModal.vue'

import PaymentHistoryList from '@/components/business/shared/payment-history-list/payment-history-list.vue'
import RegisterPaymentModal from '@/components/business/shared/register-payment-modal/register-payment-modal.vue'

import { products } from '@/composables/products/products.composable'
import { purchases } from '@/composables/purchases/purchases.composable'

import type { Purchase } from '@/core/purchases/entities/view/purchase.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import type { RegisterPaymentPayload } from '@/core/shared/entities/payment.entity'
import {
  PAYMENT_STATUS_BADGE,
  PAYMENT_STATUS_LABELS,
} from '@/core/shared/enums/payment-status.enum'
import {
  PURCHASE_STATUS,
  PURCHASE_STATUS_BADGE,
  PURCHASE_STATUS_LABELS,
  PURCHASE_STATUS_TRANSITIONS,
} from '@/core/shared/enums/purchase-status.enum'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'

import { formatCurrency } from '@/utils/currency.util'
import {
  isValidDateInput,
  todayDateInputValue,
} from '@/utils/date-input.util'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export default defineComponent({
  name: 'PurchaseActionsModal',

  components: {
    VBadge,
    VButton,
    VAlert,
    VInput,
    VConfirmDialog,
    VModal,
    PaymentHistoryList,
    RegisterPaymentModal,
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

  emits: ['update:modelValue', 'updated'],

  setup(props, { emit }) {
    const { updatePurchaseStatus, createPurchasePayment } = purchases()
    const { fetchProducts } = products()

    const actionError = ref('')
    const paymentError = ref('')
    const isPaymentModalOpen = ref(false)
    const movementDate = ref(todayDateInputValue())
    const isUpdatingStatus = ref(false)
    const isRegisteringPayment = ref(false)
    const isWarehouseConfirmOpen = ref(false)
    const isShippedConfirmOpen = ref(false)

    const purchase = computed(() => props.purchase)

    const supplierLabel = computed(() => {
      const current = purchase.value

      if (!current?.supplier) {
        return '—'
      }

      return supplierDisplayName(current.supplier)
    })

    const nextStatuses = computed(() => {
      const current = purchase.value

      if (!current) {
        return []
      }

      return PURCHASE_STATUS_TRANSITIONS[current.status] ?? []
    })

    const canMarkShipped = computed(() =>
      nextStatuses.value.includes(PURCHASE_STATUS.SHIPPED),
    )

    const canReceiveInWarehouse = computed(() =>
      nextStatuses.value.includes(PURCHASE_STATUS.IN_WAREHOUSE),
    )

    const canRegisterPayment = computed(() => {
      const current = purchase.value

      return Boolean(current && current.remainingAmount > 0)
    })

    function openShippedConfirm(): void {
      if (isUpdatingStatus.value) {
        return
      }

      actionError.value = ''
      isShippedConfirmOpen.value = true
    }

    async function markShipped(): Promise<void> {
      const current = purchase.value

      if (!current || isUpdatingStatus.value) {
        return
      }

      isUpdatingStatus.value = true
      actionError.value = ''

      try {
        await updatePurchaseStatus({
          id: current.id,
          status: PURCHASE_STATUS.SHIPPED,
        })
        isShippedConfirmOpen.value = false
        emit('updated')
      } catch (caught) {
        actionError.value = normalizeError(caught).message
        isShippedConfirmOpen.value = false
      } finally {
        isUpdatingStatus.value = false
      }
    }

    function openWarehouseConfirm(): void {
      if (isUpdatingStatus.value) {
        return
      }

      movementDate.value = todayDateInputValue()
      actionError.value = ''
      isWarehouseConfirmOpen.value = true
    }

    async function confirmWarehouseReception(): Promise<void> {
      const current = purchase.value

      if (!current || isUpdatingStatus.value) {
        return
      }

      if (!isValidDateInput(movementDate.value)) {
        actionError.value = VALIDATION_MESSAGES.REQUIRED_FEM(
          FIELD_LABELS.MOVEMENT_DATE,
        )
        return
      }

      isUpdatingStatus.value = true
      actionError.value = ''

      try {
        await updatePurchaseStatus({
          id: current.id,
          status: PURCHASE_STATUS.IN_WAREHOUSE,
          movementDate: movementDate.value,
        })
        await fetchProducts()
        isWarehouseConfirmOpen.value = false
        emit('updated')
      } catch (caught) {
        actionError.value = normalizeError(caught).message
      } finally {
        isUpdatingStatus.value = false
      }
    }

    function openPaymentModal(): void {
      if (!canRegisterPayment.value || isRegisteringPayment.value) {
        return
      }

      paymentError.value = ''
      isPaymentModalOpen.value = true
    }

    async function registerPayment(
      payload: RegisterPaymentPayload,
    ): Promise<void> {
      const current = purchase.value

      if (!current || isRegisteringPayment.value) {
        return
      }

      paymentError.value = ''
      isRegisteringPayment.value = true

      try {
        await createPurchasePayment({
          purchaseId: current.id,
          amount: payload.amount,
          paymentMethod: payload.paymentMethod,
          paymentDate: payload.paymentDate,
          operationNumber: payload.operationNumber,
          receiptFile: payload.receiptFile,
        })
        isPaymentModalOpen.value = false
        emit('updated')
      } catch (caught) {
        paymentError.value = normalizeError(caught).message
      } finally {
        isRegisteringPayment.value = false
      }
    }

    /** Solo al abrir: limpia el formulario local. No vuelve a pedir la compra. */
    watch(
      () => props.modelValue,
      (isOpen) => {
        if (!isOpen) {
          return
        }

        actionError.value = ''
        paymentError.value = ''
        isPaymentModalOpen.value = false
        movementDate.value = todayDateInputValue()
        isWarehouseConfirmOpen.value = false
        isShippedConfirmOpen.value = false
      },
    )

    return {
      purchase,
      supplierLabel,
      actionError,
      paymentError,
      isPaymentModalOpen,
      movementDate,
      isUpdatingStatus,
      isRegisteringPayment,
      isWarehouseConfirmOpen,
      isShippedConfirmOpen,
      canMarkShipped,
      canReceiveInWarehouse,
      canRegisterPayment,
      PURCHASE_STATUS_LABELS,
      PURCHASE_STATUS_BADGE,
      PAYMENT_STATUS_LABELS,
      PAYMENT_STATUS_BADGE,
      formatCurrency,
      openShippedConfirm,
      markShipped,
      openWarehouseConfirm,
      confirmWarehouseReception,
      openPaymentModal,
      registerPayment,
      updatePermission: PERMISSION_REQUIREMENTS.PURCHASES_UPDATE,
      paymentsPermission: PERMISSION_REQUIREMENTS.PURCHASES_PAYMENTS,
      emit,
    }
  },
})
