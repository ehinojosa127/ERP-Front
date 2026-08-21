import { computed, defineComponent, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import VAlert from '@/components/base/feedback/VAlert.vue'
import VButton from '@/components/base/button/VButton.vue'
import VForm from '@/components/base/form/VForm.vue'
import VInput from '@/components/base/input/VInput.vue'
import { auth } from '@/composables/auth/auth.composable'
import { ApiError } from '@/core/shared/entities/api-error.entity'
import { ROUTES } from '@/router/routes.constants'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

interface LoginFormState {
  email: string
  password: string
}

interface LoginFieldErrors {
  email?: string
  password?: string
}

export default defineComponent({
  name: 'LoginForm',

  components: {
    VAlert,
    VButton,
    VForm,
    VInput,
  },

  setup() {
    const route = useRoute()
    const router = useRouter()
    const { login } = auth()

    const form = reactive<LoginFormState>({ email: '', password: '' })
    const fieldErrors = ref<LoginFieldErrors>({})
    const formError = ref<string>('')
    const isSubmitting = ref(false)

    const canSubmit = computed(
      () => form.email.trim().length > 0 && form.password.length > 0,
    )

    function validate(): boolean {
      const errors: LoginFieldErrors = {}

      if (!form.email.trim()) {
        errors.email = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.EMAIL)
      }

      if (!form.password) {
        errors.password = VALIDATION_MESSAGES.REQUIRED_FEM(FIELD_LABELS.PASSWORD)
      }

      fieldErrors.value = errors

      return Object.keys(errors).length === 0
    }

    function applyApiError(error: ApiError): void {
      formError.value = error.message

      if (error.isValidation) {
        fieldErrors.value = {
          email: error.fieldError('email'),
          password: error.fieldError('password'),
        }
      }
    }

    function resolveRedirectTarget(): string | null {
      const redirect = route.query.redirect

      return typeof redirect === 'string' && redirect.startsWith('/')
        ? redirect
        : null
    }

    async function handleSubmit(): Promise<void> {
      if (isSubmitting.value || !validate()) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      try {
        await login({ email: form.email.trim(), password: form.password })

        const redirectTarget = resolveRedirectTarget()

        await (redirectTarget
          ? router.push(redirectTarget)
          : router.push({ name: ROUTES.DASHBOARD.NAME }))
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    return {
      form,
      fieldErrors,
      formError,
      isSubmitting,
      canSubmit,
      handleSubmit,
    }
  },
})
