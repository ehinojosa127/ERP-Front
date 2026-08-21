import {
  computed,
  defineComponent,
  ref,
  watch,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import VFileUpload from '@/components/base/file-upload/VFileUpload.vue'
import FilePreviewModal from '@/components/base/file-preview/FilePreviewModal.vue'

import type { RegisterPaymentPayload } from '@/core/shared/entities/payment.entity'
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

export interface RegisterPaymentModalProps {
  modelValue: boolean
  remainingAmount: number
  title?: string
  loading?: boolean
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
    const isLocalPreviewOpen = ref(false)

    const paymentMethodOptions = PAYMENT_METHOD_OPTIONS

    const canPreviewReceipt = computed(() =>
      receiptFile.value
        ? canPreviewFile(receiptFile.value.name, receiptFile.value.type)
        : false,
    )

    function resetForm(): void {
      formError.value = ''
      fieldErrors.value = {}
      amount.value = ''
      paymentMethod.value = String(PAYMENT_METHOD.CASH)
      paymentDate.value = todayDateInputValue()
      operationNumber.value = ''
      receiptFile.value = null
      receiptFileLabel.value = ''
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
      paymentMethodOptions,
      onReceiptFileChange,
      submit,
      isLocalPreviewOpen,
      canPreviewReceipt,
      formatCurrency,
    }
  },
})
