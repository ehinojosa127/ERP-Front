// OCULTO_FACTURACION_ELECTRONICA: filtrar también las opciones recibidas del pedido.
import { SHOW_ELECTRONIC_BILLING, isVisibleBillingKind } from '@/core/billing/constants/billing-visibility.constant'
import {
  computed,
  defineComponent,
  ref,
  watch,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import VFileUpload from '@/components/base/file-upload/VFileUpload.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'

import type {
  PaymentCondition,
  RegisterPaymentPayload,
} from '@/core/shared/entities/payment.entity'
import {
  PAYMENT_METHOD,
  PAYMENT_METHOD_OPTIONS,
  type PaymentMethod,
} from '@/core/shared/enums/payment-method.enum'
import { formatCurrency } from '@/utils/currency.util'
import {
  isValidDateInput,
  todayDateInputValue,
} from '@/utils/date-input.util'
import { canPreviewFile } from '@/utils/preview.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface BillingDocumentOption {
  value: string
  label: string
  disabled?: boolean
}

export interface RegisterPaymentModalProps {
  modelValue: boolean
  remainingAmount: number
  title?: string
  loading?: boolean
  /** Solo pedidos: emitir CPE desde el pago. */
  enableBilling?: boolean
  billingOptions?: BillingDocumentOption[]
  suggestedConcept?: string | null
}

export interface RegisterPaymentModalEmits {
  'update:modelValue': [value: boolean]
  submit: [payload: RegisterPaymentPayload]
}

interface FieldErrors {
  amount?: string
  paymentMethod?: string
  paymentDate?: string
  receiptFile?: string
  concept?: string
  documentKind?: string
}

export default defineComponent({
  name: 'RegisterPaymentModal',

  components: {
    VButton,
    VInput,
    VModal,
    VSelect,
    VFileUpload,
    FilePreviewModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    remainingAmount: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      default: 'Registrar pago',
    },
    loading: {
      type: Boolean,
      default: false,
    },
    enableBilling: {
      type: Boolean,
      default: false,
    },
    billingOptions: {
      type: Array as PropType<BillingDocumentOption[]>,
      default: () => [],
    },
    suggestedConcept: {
      type: String as PropType<string | null>,
      default: null,
    },
  },

  emits: ['update:modelValue', 'submit'],

  setup(props, { emit }) {
    const formError = ref('')
    const fieldErrors = ref<FieldErrors>({})
    const amount = ref('')
    const paymentMethod = ref<string>(String(PAYMENT_METHOD.CASH))
    const paymentDate = ref(todayDateInputValue())
    const operationNumber = ref('')
    const receiptFile = ref<File | null>(null)
    const receiptFileLabel = ref('')
    const concept = ref('')
    const conceptTouched = ref(false)
    const emitDocument = ref(false)
    const documentKind = ref(SHOW_ELECTRONIC_BILLING ? 'receipt' : 'sales_note')
    const paymentCondition = ref<PaymentCondition>('cash')
    const isLocalPreviewOpen = ref(false)

    const paymentMethodOptions = PAYMENT_METHOD_OPTIONS
    const paymentConditionOptions = [
      { value: 'cash', label: 'Contado' },
      { value: 'credit', label: 'Crédito' },
    ]

    const canPreviewReceipt = computed(() =>
      receiptFile.value
        ? canPreviewFile(receiptFile.value.name, receiptFile.value.type)
        : false,
    )

    const enabledBillingOptions = computed(() =>
      props.billingOptions.filter((option) => !option.disabled && isVisibleBillingKind(option.value)),
    )

    const isFullPayment = computed(() => {
      const parsed = Number(amount.value)

      return (
        !Number.isNaN(parsed) &&
        parsed > 0 &&
        Math.abs(parsed - props.remainingAmount) < 0.00001
      )
    })

    function applySuggestedConcept(): void {
      if (!props.suggestedConcept) {
        return
      }

      if (isFullPayment.value) {
        if (!conceptTouched.value || concept.value.trim() === '') {
          concept.value = props.suggestedConcept
          conceptTouched.value = false
        }

        return
      }

      // Adelanto: no forzar el listado de productos.
      if (!conceptTouched.value && concept.value === props.suggestedConcept) {
        concept.value = ''
      }
    }

    function onConceptInput(value: string): void {
      concept.value = value
      conceptTouched.value = true
    }

    function resetForm(): void {
      formError.value = ''
      fieldErrors.value = {}
      amount.value = ''
      paymentMethod.value = String(PAYMENT_METHOD.CASH)
      paymentDate.value = todayDateInputValue()
      operationNumber.value = ''
      receiptFile.value = null
      receiptFileLabel.value = ''
      concept.value = ''
      conceptTouched.value = false
      emitDocument.value = false
      documentKind.value =
        enabledBillingOptions.value[0]?.value ?? (SHOW_ELECTRONIC_BILLING ? 'receipt' : 'sales_note')
      paymentCondition.value = 'cash'
    }

    function onReceiptFileChange(file: File | null): void {
      receiptFile.value = file
      receiptFileLabel.value = file?.name ?? ''
      fieldErrors.value = { ...fieldErrors.value, receiptFile: undefined }
    }

    function validate(): boolean {
      const errors: FieldErrors = {}
      const parsedAmount = Number(amount.value)

      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        errors.amount = VALIDATION_MESSAGES.NUMBER_GT(FIELD_LABELS.AMOUNT, 0)
      } else if (parsedAmount > props.remainingAmount) {
        errors.amount = VALIDATION_MESSAGES.EXCEEDS(
          FIELD_LABELS.AMOUNT,
          'el saldo pendiente',
        )
      }

      if (!paymentMethod.value) {
        errors.paymentMethod = VALIDATION_MESSAGES.SELECT_REQUIRED(
          FIELD_LABELS.PAYMENT_METHOD.toLowerCase(),
        )
      }

      if (!isValidDateInput(paymentDate.value)) {
        errors.paymentDate = VALIDATION_MESSAGES.REQUIRED_FEM(
          FIELD_LABELS.PAYMENT_DATE,
        )
      }

      if (props.enableBilling && emitDocument.value && !enabledBillingOptions.value.some(option => option.value === documentKind.value)) {
        errors.documentKind = 'Selecciona el tipo de comprobante.'
      }

      fieldErrors.value = errors

      return Object.keys(errors).length === 0
    }

    function submit(): void {
      if (props.loading) {
        return
      }

      formError.value = ''

      if (!validate()) {
        return
      }

      emit('submit', {
        amount: Number(amount.value),
        paymentMethod: Number(paymentMethod.value) as PaymentMethod,
        paymentDate: paymentDate.value,
        operationNumber: operationNumber.value.trim() || null,
        receiptFile: receiptFile.value,
        concept: concept.value.trim() || null,
        emitDocument: props.enableBilling ? emitDocument.value : false,
        documentKind:
          props.enableBilling && emitDocument.value
            ? documentKind.value
            : null,
        paymentCondition:
          props.enableBilling && emitDocument.value
            ? paymentCondition.value
            : 'cash',
      })
    }

    watch(
      () => props.modelValue,
      (isOpen) => {
        if (isOpen) {
          resetForm()
        }
      },
    )

    watch(amount, () => {
      applySuggestedConcept()
    })

    watch(
      () => props.suggestedConcept,
      () => {
        applySuggestedConcept()
      },
    )

    return {
      emit,
      formError,
      fieldErrors,
      amount,
      paymentMethod,
      paymentDate,
      operationNumber,
      receiptFile,
      receiptFileLabel,
      concept,
      onConceptInput,
      emitDocument,
      documentKind,
      paymentCondition,
      paymentMethodOptions,
      paymentConditionOptions,
      enabledBillingOptions,
      onReceiptFileChange,
      submit,
      isLocalPreviewOpen,
      canPreviewReceipt,
      formatCurrency,
    }
  },
})
