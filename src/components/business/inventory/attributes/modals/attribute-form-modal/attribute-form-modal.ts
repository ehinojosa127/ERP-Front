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

import { attributes } from '@/composables/attributes/attributes.composable'

import type { InventoryAttribute } from '@/core/attributes/entities/view/attribute.view'
import type { ApiError } from '@/core/shared/entities/api-error.entity'

import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface AttributeSavedPayload {
  id: number
}

interface AttributeFormState {
  name: string
}

export default defineComponent({
  name: 'AttributeFormModal',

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
    attribute: {
      type: Object as PropType<InventoryAttribute | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createAttribute, updateAttribute } = attributes()

    const form = reactive<AttributeFormState>({ name: '' })
    const fieldErrors = ref<{ name?: string }>({})
    const formError = ref('')
    const isSubmitting = ref(false)

    const isEditing = computed(() => props.attribute !== null)
    const title = computed(() =>
      isEditing.value ? 'Editar atributo' : 'Nuevo atributo',
    )
    const submitLabel = computed(() =>
      isEditing.value ? 'Guardar cambios' : 'Crear atributo',
    )
    const canSubmit = computed(() => form.name.trim().length > 0)

    function resetForm(): void {
      form.name = props.attribute?.name ?? ''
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
        const editing = props.attribute

        if (editing) {
          await updateAttribute({ id: editing.id, name })
          emit('saved')
        } else {
          const created = await createAttribute({ name })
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
      () => [props.modelValue, props.attribute] as const,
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
