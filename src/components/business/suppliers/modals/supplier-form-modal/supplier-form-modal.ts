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
import VSelect from '@/components/base/select/VSelect.vue'

import { PERU_DEPARTMENTS } from '@/constants/peru-departments.constant'

import { suppliers } from '@/composables/suppliers/suppliers.composable'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import type { CreateSupplierCommand } from '@/core/suppliers/entities/command/supplier.commands'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'
import {
  resolveSupplierKind,
  SUPPLIER_KIND,
  SUPPLIER_KIND_LABELS,
  type Supplier,
  type SupplierKind,
} from '@/core/suppliers/entities/view/supplier.view'

export interface SupplierFormModalProps {
  modelValue: boolean
  /** `null` abre el modal en modo creación. */
  supplier: Supplier | null
}

export interface SupplierSavedPayload {
  id: number
}

export interface SupplierFormModalEmits {
  'update:modelValue': [value: boolean]
  saved: [payload?: SupplierSavedPayload]
}

export interface SupplierKindOption {
  label: string
  value: SupplierKind
}

interface SupplierFormState {
  kind: SupplierKind
  name: string
  lastname: string
  companyName: string
  ruc: string
  dni: string
  phoneNumber: string
  city: string
}

interface SupplierFieldErrors {
  name?: string
  lastname?: string
  companyName?: string
  ruc?: string
  dni?: string
  phoneNumber?: string
  city?: string
}

const DIGITS_PATTERN = /^\d+$/
const DNI_LENGTH = 8
const RUC_LENGTH = 11
const PHONE_MIN_LENGTH = 6
const PHONE_MAX_LENGTH = 15

const KIND_OPTIONS: readonly SupplierKindOption[] = [
  { label: SUPPLIER_KIND_LABELS[SUPPLIER_KIND.PERSON], value: SUPPLIER_KIND.PERSON },
  {
    label: SUPPLIER_KIND_LABELS[SUPPLIER_KIND.COMPANY],
    value: SUPPLIER_KIND.COMPANY,
  },
]

function toFormState(supplier: Supplier | null): SupplierFormState {
  return {
    kind: supplier ? resolveSupplierKind(supplier) : SUPPLIER_KIND.PERSON,
    name: supplier?.name ?? '',
    lastname: supplier?.lastname ?? '',
    companyName: supplier?.companyName ?? '',
    ruc: supplier?.ruc ?? '',
    dni: supplier?.dni ?? '',
    phoneNumber: supplier?.phoneNumber ?? '',
    city: supplier?.city ?? '',
  }
}

function parseKind(value: string): SupplierKind {
  return value === SUPPLIER_KIND.COMPANY
    ? SUPPLIER_KIND.COMPANY
    : SUPPLIER_KIND.PERSON
}

export default defineComponent({
  name: 'SupplierFormModal',

  components: {
    VAutocomplete,
    VButton,
    VAlert,
    VForm,
    VInput,
    VModal,
    VSelect,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    supplier: {
      type: Object as PropType<Supplier | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createSupplier, updateSupplier } = suppliers()

    const form = reactive<SupplierFormState>(toFormState(null))
    const fieldErrors = ref<SupplierFieldErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditing = computed(() => props.supplier !== null)
    const isCompany = computed(() => form.kind === SUPPLIER_KIND.COMPANY)
    const title = computed(() =>
      isEditing.value ? 'Editar proveedor' : 'Nuevo proveedor',
    )
    const submitLabel = computed(() =>
      isEditing.value ? 'Guardar cambios' : 'Crear proveedor',
    )

    /** `VSelect` trabaja con strings: aquí se normaliza al tipo del dominio. */
    const kind = computed<string>({
      get: () => form.kind,
      set: (value) => changeKind(parseKind(value)),
    })

    const canSubmit = computed(() => {
      const hasContact =
        form.phoneNumber.trim().length > 0 && form.city.trim().length > 0

      if (isCompany.value) {
        return (
          hasContact &&
          form.companyName.trim().length > 0 &&
          form.ruc.trim().length > 0
        )
      }

      return (
        hasContact &&
        form.name.trim().length > 0 &&
        form.lastname.trim().length > 0 &&
        form.dni.trim().length > 0
      )
    })

    /** Al cambiar de naturaleza se limpian los campos que dejan de aplicar. */
    function changeKind(nextKind: SupplierKind): void {
      if (form.kind === nextKind) {
        return
      }

      form.kind = nextKind

      if (nextKind === SUPPLIER_KIND.COMPANY) {
        form.dni = ''
      } else {
        form.companyName = ''
        form.ruc = ''
      }

      fieldErrors.value = {}
    }

    function resetForm(): void {
      Object.assign(form, toFormState(props.supplier))
      fieldErrors.value = {}
      formError.value = ''
    }

    function validateDocument(errors: SupplierFieldErrors): void {
      const dni = form.dni.trim()
      const ruc = form.ruc.trim()

      if (isCompany.value) {
        if (!form.companyName.trim()) {
          errors.companyName = VALIDATION_MESSAGES.REQUIRED_FEM(
            FIELD_LABELS.COMPANY_NAME,
          )
        }

        if (!ruc) {
          errors.ruc = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.RUC)
        } else if (!DIGITS_PATTERN.test(ruc)) {
          errors.ruc = VALIDATION_MESSAGES.DIGITS_ONLY(FIELD_LABELS.RUC)
        } else if (ruc.length !== RUC_LENGTH) {
          errors.ruc = VALIDATION_MESSAGES.EXACT_DIGITS(FIELD_LABELS.RUC, RUC_LENGTH)
        }
      } else {
        if (!form.name.trim()) {
          errors.name = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.NAME)
        }

        if (!form.lastname.trim()) {
          errors.lastname = VALIDATION_MESSAGES.REQUIRED_PLURAL(
            FIELD_LABELS.LASTNAMES,
          )
        }

        if (!dni) {
          errors.dni = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.DNI)
        }
      }

      if (dni && !DIGITS_PATTERN.test(dni)) {
        errors.dni = VALIDATION_MESSAGES.DIGITS_ONLY(FIELD_LABELS.DNI)
      } else if (dni && dni.length !== DNI_LENGTH) {
        errors.dni = VALIDATION_MESSAGES.EXACT_DIGITS(FIELD_LABELS.DNI, DNI_LENGTH)
      }
    }

    function validate(): boolean {
      const errors: SupplierFieldErrors = {}
      const phoneNumber = form.phoneNumber.trim()

      validateDocument(errors)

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
        companyName: error.fieldError('company_name'),
        ruc: error.fieldError('ruc'),
        dni: error.fieldError('dni'),
        phoneNumber: error.fieldError('phone_number'),
        city: error.fieldError('city'),
      }
    }

    function close(): void {
      emit('update:modelValue', false)
    }

    function buildPayload(): CreateSupplierCommand {
      const company = isCompany.value

      return {
        name: form.name.trim() || null,
        lastname: form.lastname.trim() || null,
        companyName: company ? form.companyName.trim() : null,
        ruc: company ? form.ruc.trim() : null,
        dni: company ? null : form.dni.trim() || null,
        phoneNumber: form.phoneNumber.trim(),
        city: form.city.trim(),
      }
    }

    async function handleSubmit(): Promise<void> {
      if (isSubmitting.value || !validate()) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      const payload = buildPayload()

      try {
        const editingSupplier = props.supplier

        if (editingSupplier) {
          await updateSupplier({ id: editingSupplier.id, ...payload })
          emit('saved')
        } else {
          const created = await createSupplier(payload)
          emit('saved', { id: created.id })
        }

        close()
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    watch(
      () => [props.modelValue, props.supplier] as const,
      ([isOpen]) => {
        if (isOpen) {
          resetForm()
        }
      },
      { immediate: true },
    )

    return {
      emit,
      form,
      kind,
      kindOptions: KIND_OPTIONS,
      fieldErrors,
      formError,
      isSubmitting,
      isCompany,
      title,
      submitLabel,
      canSubmit,
      handleSubmit,
      close,
      PERU_DEPARTMENTS,
    }
  },
})
