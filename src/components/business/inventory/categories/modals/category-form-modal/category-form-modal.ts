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

import { categories } from '@/composables/categories/categories.composable'

import type { Category } from '@/core/categories/entities/view/category.view'
import type { ApiError } from '@/core/shared/entities/api-error.entity'

import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface CategorySavedPayload {
  id: number
}

interface CategoryFormState {
  name: string
}

export default defineComponent({
  name: 'CategoryFormModal',

  components: {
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
    category: {
      type: Object as PropType<Category | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createCategory, updateCategory } = categories()

    const form = reactive<CategoryFormState>({ name: '' })
    const fieldErrors = ref<{ name?: string }>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditing = computed(() => props.category !== null)
    const title = computed(() =>
      isEditing.value ? 'Editar categoría' : 'Nueva categoría',
    )
    const submitLabel = computed(() =>
      isEditing.value ? 'Guardar cambios' : 'Crear categoría',
    )
    const canSubmit = computed(() => form.name.trim().length > 0)

    function resetForm(): void {
      form.name = props.category?.name ?? ''
      fieldErrors.value = {}
      formError.value = ''
    }

    function validate(): boolean {
      const errors: { name?: string } = {}

      if (!form.name.trim()) {
        errors.name = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.NAME)
      }

      fieldErrors.value = errors

      return Object.keys(errors).length === 0
    }

    function applyApiError(error: ApiError): void {
      formError.value = error.message

      if (error.isValidation) {
        fieldErrors.value = { name: error.fieldError('name') }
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

      const name = form.name.trim()

      try {
        const editing = props.category

        if (editing) {
          await updateCategory({ id: editing.id, name })
          emit('saved')
        } else {
          const created = await createCategory({ name })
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
      () => [props.modelValue, props.category] as const,
      ([isOpen]) => {
        if (isOpen) {
          resetForm()
        }
      },
      { immediate: true },
    )

    return {
      form,
      fieldErrors,
      formError,
      isSubmitting,
      title,
      submitLabel,
      canSubmit,
      handleSubmit,
      close,
      emit,
    }
  },
})
