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
import VSelect from '@/components/base/select/VSelect.vue'

import { roles } from '@/composables/roles/roles.composable'
import { users } from '@/composables/users/users.composable'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'
import type { UpdateUserCommand } from '@/core/users/entities/command/user.commands'
import type { User } from '@/core/users/entities/view/user.view'

const PASSWORD_MIN_LENGTH = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface UserFormModalProps {
  /** `null` abre el modal en modo creación. */
  modelValue: boolean
  user: User | null
}

interface UserFormState {
  username: string
  email: string
  roleId: string
  password: string
  passwordConfirmation: string
}

interface UserFieldErrors {
  username?: string
  email?: string
  roleId?: string
  password?: string
  passwordConfirmation?: string
}

export default defineComponent({
  name: 'UserFormModal',

  components: {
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
    user: {
      type: Object as PropType<User | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createUser, updateUser } = users()
    const { roleOptions, ensureRoleCatalogLoaded } = roles()

    const form = reactive<UserFormState>({
      username: '',
      email: '',
      roleId: '',
      password: '',
      passwordConfirmation: '',
    })
    const fieldErrors = ref<UserFieldErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditMode = computed(() => props.user !== null)
    const title = computed(() =>
      isEditMode.value ? 'Editar usuario' : 'Nuevo usuario',
    )
    const submitLabel = computed(() =>
      isEditMode.value ? 'Guardar cambios' : 'Crear usuario',
    )
    const passwordHint = computed(() =>
      isEditMode.value
        ? 'Déjala vacía para no cambiar la contraseña.'
        : `Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`,
    )
    const canSubmit = computed(
      () =>
        form.username.trim().length > 0 &&
        form.email.trim().length > 0 &&
        form.roleId.length > 0,
    )

    function resetForm(): void {
      form.username = props.user?.username ?? ''
      form.email = props.user?.email ?? ''
      form.roleId = props.user ? String(props.user.roleId) : ''
      form.password = ''
      form.passwordConfirmation = ''
      fieldErrors.value = {}
      formError.value = ''
    }

    watch(
      () => props.modelValue,
      (isOpen) => {
        if (!isOpen) {
          return
        }

        resetForm()
        void ensureRoleCatalogLoaded()
      },
      { immediate: true },
    )

    function validate(): boolean {
      const errors: UserFieldErrors = {}
      const email = form.email.trim()

      if (!form.username.trim()) {
        errors.username = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.USERNAME)
      }

      if (!email) {
        errors.email = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.EMAIL)
      } else if (!EMAIL_PATTERN.test(email)) {
        errors.email = VALIDATION_MESSAGES.EMAIL_INVALID
      }

      if (!form.roleId) {
        errors.roleId = VALIDATION_MESSAGES.SELECT_REQUIRED(FIELD_LABELS.ROLE)
      }

      // En edición la contraseña solo se valida si el usuario escribió algo.
      if (!isEditMode.value && !form.password) {
        errors.password = VALIDATION_MESSAGES.REQUIRED_FEM(FIELD_LABELS.PASSWORD)
      } else if (form.password && form.password.length < PASSWORD_MIN_LENGTH) {
        errors.password = VALIDATION_MESSAGES.MIN_LENGTH(
          FIELD_LABELS.PASSWORD,
          PASSWORD_MIN_LENGTH,
        )
      }

      if (form.password && form.password !== form.passwordConfirmation) {
        errors.passwordConfirmation = VALIDATION_MESSAGES.PASSWORDS_MISMATCH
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
        username: error.fieldError('username'),
        email: error.fieldError('email'),
        password: error.fieldError('password'),
        roleId: error.fieldError('role_id'),
      }
    }

    async function submitUser(): Promise<void> {
      const username = form.username.trim()
      const email = form.email.trim()
      const roleId = Number(form.roleId)

      if (!props.user) {
        await createUser({
          username,
          email,
          password: form.password,
          passwordConfirmation: form.passwordConfirmation,
          roleId,
        })

        return
      }

      const command: UpdateUserCommand = {
        id: props.user.id,
        username,
        email,
        roleId,
      }

      if (form.password) {
        command.password = form.password
        command.passwordConfirmation = form.passwordConfirmation
      }

      await updateUser(command)
    }

    async function handleSubmit(): Promise<void> {
      if (isSubmitting.value || !validate()) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      try {
        await submitUser()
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
      isEditMode,
      title,
      submitLabel,
      passwordHint,
      canSubmit,
      roleOptions,
      close,
      handleSubmit,
    }
  },
})
