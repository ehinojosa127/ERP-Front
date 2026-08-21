import {
  computed,
  defineComponent,
  reactive,
  ref,
  watch,
  type PropType,
} from 'vue'

import VAutocomplete from '@/components/base/autocomplete/VAutocomplete.vue'
import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VForm from '@/components/base/form/VForm.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'

import { PERU_DEPARTMENTS } from '@/constants/peru-departments.constant'

import { customers } from '@/composables/customers/customers.composable'

import type { Customer } from '@/core/customers/entities/view/customer.view'
import type { ApiError } from '@/core/shared/entities/api-error.entity'

import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

const DNI_LENGTH = 8
const PHONE_MIN_LENGTH = 6
const PHONE_MAX_LENGTH = 15
const DIGITS_PATTERN = /^\d+$/

export interface CustomerFormModalProps {
  modelValue: boolean
  /** `null` abre el formulario en modo creación. */
  customer: Customer | null
}

export interface CustomerSavedPayload {
  id: number
}

const RUC_LENGTH = 11

interface CustomerFormState {
  name: string
  lastname: string
  dni: string
  ruc: string
  legalName: string
  address: string
  phoneNumber: string
  city: string
  agencyDestination: string
}

interface CustomerFormErrors {
  name?: string
  lastname?: string
  dni?: string
  ruc?: string
  legalName?: string
  address?: string
  phoneNumber?: string
  city?: string
  agencyDestination?: string
}

function emptyForm(): CustomerFormState {
  return {
    name: '',
    lastname: '',
    dni: '',
    ruc: '',
    legalName: '',
    address: '',
    phoneNumber: '',
    city: '',
    agencyDestination: '',
  }
}

function toFormState(customer: Customer): CustomerFormState {
  return {
    name: customer.name,
    lastname: customer.lastname,
    dni: customer.dni ?? '',
    ruc: customer.ruc ?? '',
    legalName: customer.legalName ?? '',
    address: customer.address ?? '',
    phoneNumber: customer.phoneNumber ?? '',
    city: customer.city ?? '',
    agencyDestination: customer.agencyDestination ?? '',
  }
}

export default defineComponent({
  name: 'CustomerFormModal',

  components: {
    VAutocomplete,
    VButton,
    VAlert,
    VForm,
    VInput,
    VModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    customer: {
      type: Object as PropType<Customer | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createCustomer, updateCustomer } = customers()

    const form = reactive<CustomerFormState>(emptyForm())
    const fieldErrors = ref<CustomerFormErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditing = computed(() => props.customer !== null)
    const title = computed(() =>
      isEditing.value ? 'Editar cliente' : 'Nuevo cliente',
    )
    const submitLabel = computed(() =>
      isEditing.value ? 'Guardar cambios' : 'Crear cliente',
    )

    function resetForm(): void {
      Object.assign(form, props.customer ? toFormState(props.customer) : emptyForm())
      fieldErrors.value = {}
      formError.value = ''
    }

    watch(
      () => [props.modelValue, props.customer] as const,
      ([isOpen]) => {
        if (isOpen) {
          resetForm()
        }
      },
      { immediate: true },
    )

    function validate(): boolean {
      const errors: CustomerFormErrors = {}
      const dni = form.dni.trim()
      const phoneNumber = form.phoneNumber.trim()

      if (!form.name.trim()) {
        errors.name = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.NAME)
      }

      if (!form.lastname.trim()) {
        errors.lastname = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.LASTNAME)
      }

      if (!dni) {
        errors.dni = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.DNI)
      } else if (!DIGITS_PATTERN.test(dni) || dni.length !== DNI_LENGTH) {
        errors.dni = VALIDATION_MESSAGES.EXACT_DIGITS(FIELD_LABELS.DNI, DNI_LENGTH)
      }

      const ruc = form.ruc.trim()

      if (ruc && (!DIGITS_PATTERN.test(ruc) || ruc.length !== RUC_LENGTH)) {
        errors.ruc = VALIDATION_MESSAGES.EXACT_DIGITS('RUC', RUC_LENGTH)
      }

      if (!phoneNumber) {
        errors.phoneNumber = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.PHONE)
      } else if (!DIGITS_PATTERN.test(phoneNumber)) {
        errors.phoneNumber = VALIDATION_MESSAGES.DIGITS_ONLY(FIELD_LABELS.PHONE)
      } else if (
        phoneNumber.length < PHONE_MIN_LENGTH ||
        phoneNumber.length > PHONE_MAX_LENGTH
      ) {
        errors.phoneNumber = VALIDATION_MESSAGES.DIGITS_BETWEEN(
          FIELD_LABELS.PHONE,
          PHONE_MIN_LENGTH,
          PHONE_MAX_LENGTH,
        )
      }

      if (!form.city.trim()) {
        errors.city = VALIDATION_MESSAGES.REQUIRED_FEM(FIELD_LABELS.CITY)
      }

      fieldErrors.value = errors

      return Object.keys(errors).length === 0
    }

    function applyApiError(error: ApiError): void {
      formError.value = error.message

      if (!error.isValidation) {
        return
      }

      fieldErrors.value = {
        name: error.fieldError('name'),
        lastname: error.fieldError('lastname'),
        dni: error.fieldError('dni'),
        ruc: error.fieldError('ruc'),
        legalName: error.fieldError('legal_name'),
        address: error.fieldError('address'),
        phoneNumber: error.fieldError('phone_number'),
        city: error.fieldError('city'),
        agencyDestination: error.fieldError('agency_destination'),
      }
    }

    function close(): void {
      emit('update:modelValue', false)
    }

    async function handleSubmit(): Promise<void> {
      if (isSubmitting.value || !validate()) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      const payload = {
        name: form.name.trim(),
        lastname: form.lastname.trim(),
        dni: form.dni.trim(),
        ruc: form.ruc.trim() || null,
        legalName: form.legalName.trim() || null,
        address: form.address.trim() || null,
        phoneNumber: form.phoneNumber.trim(),
        city: form.city.trim(),
        agencyDestination: form.agencyDestination.trim() || null,
      }

      try {
        const current = props.customer

        if (current) {
          await updateCustomer({ ...payload, id: current.id })
          emit('saved')
        } else {
          const created = await createCustomer(payload)
          emit('saved', { id: created.id })
        }

        close()
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      emit,
      form,
      fieldErrors,
      formError,
      isSubmitting,
      title,
      submitLabel,
      close,
      handleSubmit,
      PERU_DEPARTMENTS,
    }
  },
})
