import {
  computed,
  defineComponent,
  reactive,
  ref,
  watch,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VForm from '@/components/base/form/VForm.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VTextarea from '@/components/base/textarea/VTextarea.vue'

import { roles } from '@/composables/roles/roles.composable'
import type { Role } from '@/core/roles/entities/view/role.view'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

const DESCRIPTION_MAX_LENGTH = 500

export interface RoleFormModalProps {
  /** `null` abre el modal en modo creación. */
  modelValue: boolean
  role: Role | null
}

interface RoleFormState {
  name: string
  description: string
}

interface RoleFieldErrors {
  name?: string
  description?: string
}

export default defineComponent({
  name: 'RoleFormModal',

  components: {
    VButton,
    VAlert,
    VForm,
    VInput,
    VModal,
    VTextarea,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    role: {
      type: Object as PropType<Role | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createRole, updateRole } = roles()

    const form = reactive<RoleFormState>({ name: '', description: '' })
    const fieldErrors = ref<RoleFieldErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditMode = computed(() => props.role !== null)
    const title = computed(() => (isEditMode.value ? 'Editar rol' : 'Nuevo rol'))
    const submitLabel = computed(() =>
      isEditMode.value ? 'Guardar cambios' : 'Crear rol',
    )
    const descriptionHint = computed(
      () => `${form.description.length} / ${DESCRIPTION_MAX_LENGTH} caracteres.`,
    )
    const canSubmit = computed(() => form.name.trim().length > 0)

    function resetForm(): void {
      form.name = props.role?.name ?? ''
      form.description = props.role?.description ?? ''
      fieldErrors.value = {}
      formError.value = ''
    }

    watch(
      () => props.modelValue,
      (isOpen) => {
        if (isOpen) {
          resetForm()
        }
      },
      { immediate: true },
    )

    function validate(): boolean {
      const errors: RoleFieldErrors = {}

      if (!form.name.trim()) {
        errors.name = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.ROLE_NAME)
      }

      if (!form.description.trim()) {
        errors.description = VALIDATION_MESSAGES.REQUIRED_FEM(
          FIELD_LABELS.DESCRIPTION,
        )
      } else if (form.description.trim().length > DESCRIPTION_MAX_LENGTH) {
        errors.description = VALIDATION_MESSAGES.MAX_LENGTH(
          FIELD_LABELS.DESCRIPTION,
          DESCRIPTION_MAX_LENGTH,
        )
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
        description: error.fieldError('description'),
      }
    }

    async function handleSubmit(): Promise<void> {
      if (isSubmitting.value || !validate()) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      const name = form.name.trim()
      const description = form.description.trim()

      try {
        await (props.role
          ? updateRole({ id: props.role.id, name, description })
          : createRole({ name, description }))

        emit('saved')
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    function close(): void {
      if (isSubmitting.value) {
        return
      }

      emit('update:modelValue', false)
    }

    return {
      form,
      fieldErrors,
      formError,
      isSubmitting,
      title,
      submitLabel,
      descriptionHint,
      canSubmit,
      close,
      handleSubmit,
    }
  },
})
