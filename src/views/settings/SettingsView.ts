import { computed, defineComponent, onMounted, reactive, ref } from 'vue'

import VAlert from '@/components/base/feedback/VAlert.vue'
import VButton from '@/components/base/button/VButton.vue'
import VCard from '@/components/base/card/VCard.vue'
import VImageCropper from '@/components/base/image-cropper/VImageCropper.vue'
import BillingTemplateSettings from '@/components/business/settings/billing-template-settings/billing-template-settings.vue'
import VInput from '@/components/base/input/VInput.vue'
import VPageLayout from '@/components/base/layout/VPageLayout.vue'
import VSwitch from '@/components/base/switch/VSwitch.vue'
import { AuthService } from '@/core/auth/services/auth.service'
import { ProfileService } from '@/core/auth/services/profile.service'
import { auth } from '@/composables/auth/auth.composable'
import { permissions } from '@/composables/auth/permissions.composable'
import { theme } from '@/composables/settings/theme.composable'
import { THEME_MODE } from '@/stores/settings/theme.types'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

const MAX_AVATAR_BYTES = 2 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default defineComponent({
  name: 'SettingsView',

  components: {
    VAlert,
    VButton,
    VCard,
    VImageCropper,
    BillingTemplateSettings,
    VInput,
    VPageLayout,
    VSwitch,
  },

  setup() {
    const { user, setAvatarUrl } = auth()
    const { permissionIds } = permissions()
    const { isDark, setTheme } = theme()
    const profileService = ProfileService.getInstance()
    const authService = AuthService.getInstance()

    const passwordForm = reactive({
      currentPassword: '',
      password: '',
      passwordConfirmation: '',
    })
    const passwordErrors = ref<Record<string, string>>({})
    const passwordError = ref('')
    const passwordSuccess = ref('')
    const isChangingPassword = ref(false)

    const avatarError = ref('')
    const avatarSuccess = ref('')
    const isUploadingAvatar = ref(false)
    const isCropperOpen = ref(false)
    const cropSource = ref<File | null>(null)

    const avatarUrl = computed(() => user.value?.avatarUrl ?? null)

    function handleThemeChange(enabled: boolean): void {
      setTheme(enabled ? THEME_MODE.DARK : THEME_MODE.LIGHT)
    }

    function validatePassword(): boolean {
      const errors: Record<string, string> = {}

      if (!passwordForm.currentPassword) {
        errors.currentPassword = VALIDATION_MESSAGES.REQUIRED(
          FIELD_LABELS.CURRENT_PASSWORD,
        )
      }

      if (!passwordForm.password || passwordForm.password.length < 8) {
        errors.password = 'La nueva contraseña debe tener al menos 8 caracteres.'
      }

      if (passwordForm.password !== passwordForm.passwordConfirmation) {
        errors.passwordConfirmation =
          'La confirmación de la nueva contraseña no coincide.'
      }

      if (
        passwordForm.password &&
        passwordForm.password === passwordForm.currentPassword
      ) {
        errors.password = 'La nueva contraseña debe ser diferente a la actual.'
      }

      passwordErrors.value = errors

      return Object.keys(errors).length === 0
    }

    async function submitPassword(): Promise<void> {
      if (isChangingPassword.value || !validatePassword()) {
        return
      }

      isChangingPassword.value = true
      passwordError.value = ''
      passwordSuccess.value = ''

      try {
        await profileService.changePassword({
          currentPassword: passwordForm.currentPassword,
          password: passwordForm.password,
          passwordConfirmation: passwordForm.passwordConfirmation,
        })
        passwordForm.currentPassword = ''
        passwordForm.password = ''
        passwordForm.passwordConfirmation = ''
        passwordSuccess.value = 'Contraseña actualizada correctamente.'
      } catch (caught) {
        const error = normalizeError(caught)
        passwordError.value = error.message

        if (error.isValidation) {
          passwordErrors.value = {
            currentPassword: error.fieldError('current_password') ?? '',
            password: error.fieldError('password') ?? '',
            passwordConfirmation:
              error.fieldError('password_confirmation') ?? '',
          }
        }
      } finally {
        isChangingPassword.value = false
      }
    }

    function openFilePicker(): void {
      document.getElementById('settings-avatar-input')?.click()
    }

    function onFileSelected(event: Event): void {
      const input = event.target as HTMLInputElement
      const file = input.files?.[0]
      input.value = ''
      avatarError.value = ''
      avatarSuccess.value = ''

      if (!file) {
        return
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        avatarError.value = 'Formatos permitidos: JPG, PNG o WEBP.'
        return
      }

      if (file.size > MAX_AVATAR_BYTES) {
        avatarError.value = 'La imagen no puede superar los 2 MB.'
        return
      }

      cropSource.value = file
      isCropperOpen.value = true
    }

    async function onCropConfirmed(blob: Blob): Promise<void> {
      isUploadingAvatar.value = true
      avatarError.value = ''
      avatarSuccess.value = ''

      try {
        const url = await profileService.updateAvatar(blob)
        setAvatarUrl(url)
        avatarSuccess.value = 'Foto de perfil actualizada.'
      } catch (caught) {
        avatarError.value = normalizeError(caught).message
      } finally {
        isUploadingAvatar.value = false
        cropSource.value = null
      }
    }

    async function removeAvatar(): Promise<void> {
      isUploadingAvatar.value = true
      avatarError.value = ''

      try {
        await profileService.deleteAvatar()
        setAvatarUrl(null)
        avatarSuccess.value = 'Foto de perfil eliminada.'
      } catch (caught) {
        avatarError.value = normalizeError(caught).message
      } finally {
        isUploadingAvatar.value = false
      }
    }

    onMounted(async () => {
      try {
        const current = await authService.getCurrentUser()
        setAvatarUrl(current.avatarUrl)
      } catch {
        // UI usable sin perfil remota.
      }
    })

    return {
      user,
      permissionIds,
      isDark,
      handleThemeChange,
      passwordForm,
      passwordErrors,
      passwordError,
      passwordSuccess,
      isChangingPassword,
      submitPassword,
      avatarUrl,
      avatarError,
      avatarSuccess,
      isUploadingAvatar,
      isCropperOpen,
      cropSource,
      openFilePicker,
      onFileSelected,
      onCropConfirmed,
      removeAvatar,
      accountUpdatePermission: PERMISSION_REQUIREMENTS.ACCOUNT_UPDATE,
      billingTemplatesPermission: PERMISSION_REQUIREMENTS.BILLING_MANAGE_TEMPLATES,
    }
  },
})
