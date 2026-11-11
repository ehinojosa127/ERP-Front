import {
  computed,
  defineComponent,
  reactive,
  ref,
  watch,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VFieldAddButton from '@/components/base/field-add-button/VFieldAddButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VForm from '@/components/base/form/VForm.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VTextarea from '@/components/base/textarea/VTextarea.vue'

import AttributeFormModal from '@/components/business/inventory/attributes/modals/attribute-form-modal/attribute-form-modal.vue'
import type { AttributeSavedPayload } from '@/components/business/inventory/attributes/modals/attribute-form-modal/attribute-form-modal'
import CategoryFormModal from '@/components/business/inventory/categories/modals/category-form-modal/category-form-modal.vue'
import type { CategorySavedPayload } from '@/components/business/inventory/categories/modals/category-form-modal/category-form-modal'

import { products } from '@/composables/products/products.composable'

import { AttributesService } from '@/core/attributes/services/attributes.service'
import { CategoriesService } from '@/core/categories/services/categories.service'
import type { ProductDetailInput } from '@/core/products/entities/command/product.commands'
import type { Product } from '@/core/products/entities/view/product.view'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import { loadLookupOptions } from '@/core/shared/utils/load-lookup-options.util'
import { LOOKUP_PAGE_SIZE } from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface ProductSavedPayload {
  id: number
  sku: string
}

interface DetailDraft {
  localId: string
  id?: number
  attributeId: string
  value: string
}

interface ProductFormState {
  name: string
  description: string
  salePrice: string
  categoryId: string
  details: DetailDraft[]
}

interface ProductFieldErrors {
  name?: string
  salePrice?: string
  categoryId?: string
  details?: string
}

let detailSequence = 0

function nextLocalId(): string {
  detailSequence += 1

  return `detail-${detailSequence}`
}

function toFormState(product: Product | null): ProductFormState {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    salePrice: product ? String(product.salePrice) : '',
    categoryId: product ? String(product.categoryId) : '',
    details: (product?.details ?? []).map((detail) => ({
      localId: nextLocalId(),
      id: detail.id,
      attributeId: String(detail.attributeId),
      value: detail.value,
    })),
  }
}

export default defineComponent({
  name: 'ProductFormModal',

  components: {
    VButton,
    VFieldAddButton,
    VAlert,
    VForm,
    VIcon,
    VInput,
    VModal,
    VSelect,
    VTextarea,
    AttributeFormModal,
    CategoryFormModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    product: {
      type: Object as PropType<Product | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createProduct, updateProduct } = products()
    const categoriesService = CategoriesService.getInstance()
    const attributesService = AttributesService.getInstance()

    const form = reactive<ProductFormState>(toFormState(null))
    const fieldErrors = ref<ProductFieldErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)
    const createdSku = ref<string | null>(null)
    const categoryOptions = ref<SelectOption[]>([])
    const attributeOptions = ref<SelectOption[]>([])
    const isCategoryFormOpen = ref(false)
    const isAttributeFormOpen = ref(false)
    const detailTargetForNewAttribute = ref<string | null>(null)

    const isEditing = computed(() => props.product !== null)
    const title = computed(() =>
      isEditing.value ? 'Editar producto' : 'Nuevo producto',
    )
    const submitLabel = computed(() =>
      isEditing.value ? 'Guardar cambios' : 'Crear producto',
    )
    const stockLabel = computed(() =>
      props.product ? String(props.product.stock) : '0',
    )
    const skuLabel = computed(() => {
      if (createdSku.value) {
        return createdSku.value
      }

      return props.product?.sku ?? 'Se generará al guardar'
    })

    const canSubmit = computed(
      () =>
        form.name.trim().length > 0 &&
        form.categoryId !== '' &&
        form.salePrice.trim().length > 0,
    )

    async function loadLookups(): Promise<void> {
      const [categoriesResult, attributesResult] = await Promise.all([
        loadLookupOptions((page) => categoriesService.getCategories({ page, perPage: LOOKUP_PAGE_SIZE })),
        loadLookupOptions((page) => attributesService.getAttributes({ page, perPage: LOOKUP_PAGE_SIZE })),
      ])

      categoryOptions.value = categoriesResult.items.map((item) => ({
        label: item.name,
        value: String(item.id),
      }))

      attributeOptions.value = attributesResult.items.map((item) => ({
        label: item.name,
        value: String(item.id),
      }))
    }

    function resetForm(): void {
      Object.assign(form, toFormState(props.product))
      fieldErrors.value = {}
      formError.value = ''
      createdSku.value = null
      isCategoryFormOpen.value = false
      isAttributeFormOpen.value = false
      detailTargetForNewAttribute.value = null
    }

    function addDetail(): void {
      form.details.push({
        localId: nextLocalId(),
        attributeId: '',
        value: '',
      })
    }

    function removeDetail(localId: string): void {
      form.details = form.details.filter((detail) => detail.localId !== localId)
    }

    function openCreateCategory(): void {
      isCategoryFormOpen.value = true
    }

    function openCreateAttribute(localId: string): void {
      detailTargetForNewAttribute.value = localId
      isAttributeFormOpen.value = true
    }

    async function handleCategorySaved(
      payload?: CategorySavedPayload,
    ): Promise<void> {
      await loadLookups()

      if (payload) {
        form.categoryId = String(payload.id)
      }
    }

    async function handleAttributeSaved(
      payload?: AttributeSavedPayload,
    ): Promise<void> {
      await loadLookups()

      if (!payload) {
        return
      }

      const targetLocalId = detailTargetForNewAttribute.value
      const target =
        form.details.find((detail) => detail.localId === targetLocalId) ??
        form.details.find((detail) => !detail.attributeId) ??
        form.details[0]

      if (target) {
        target.attributeId = String(payload.id)
      }

      detailTargetForNewAttribute.value = null
    }

    function validate(): boolean {
      const errors: ProductFieldErrors = {}
      const salePrice = Number(form.salePrice)

      if (!form.name.trim()) {
        errors.name = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.NAME)
      }

      if (!form.categoryId) {
        errors.categoryId = VALIDATION_MESSAGES.SELECT_REQUIRED(
          FIELD_LABELS.CATEGORY,
        )
      }

      if (form.salePrice.trim() === '' || Number.isNaN(salePrice)) {
        errors.salePrice = VALIDATION_MESSAGES.REQUIRED(FIELD_LABELS.SALE_PRICE)
      } else if (salePrice < 0) {
        errors.salePrice = VALIDATION_MESSAGES.NUMBER_MIN(
          FIELD_LABELS.SALE_PRICE,
          0,
        )
      }

      const seenAttributes = new Set<string>()

      for (const detail of form.details) {
        if (!detail.attributeId || !detail.value.trim()) {
          errors.details = 'Cada detalle debe tener atributo y valor.'
          break
        }

        if (seenAttributes.has(detail.attributeId)) {
          errors.details = VALIDATION_MESSAGES.DUPLICATE('El atributo')
          break
        }

        seenAttributes.add(detail.attributeId)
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
        salePrice: error.fieldError('sale_price'),
        categoryId: error.fieldError('category_id'),
        details: error.fieldError('details'),
      }
    }

    function buildDetails(): ProductDetailInput[] {
      return form.details.map((detail) => ({
        id: detail.id,
        attributeId: Number(detail.attributeId),
        value: detail.value.trim(),
      }))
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
        description: form.description.trim() || null,
        salePrice: Number(form.salePrice),
        categoryId: Number(form.categoryId),
        details: buildDetails(),
      }

      try {
        const editing = props.product

        if (editing) {
          await updateProduct({ id: editing.id, ...payload })
          emit('saved')
        } else {
          const created = await createProduct(payload)
          createdSku.value = created.sku
          emit('saved', { id: created.id, sku: created.sku })
        }

        close()
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    watch(
      () => [props.modelValue, props.product] as const,
      async ([isOpen]) => {
        if (!isOpen) {
          return
        }

        resetForm()
        await loadLookups()
      },
      { immediate: true },
    )

    return {
      form,
      fieldErrors,
      formError,
      isSubmitting,
      isEditing,
      title,
      submitLabel,
      canSubmit,
      categoryOptions,
      attributeOptions,
      isCategoryFormOpen,
      isAttributeFormOpen,
      skuLabel,
      stockLabel,
      createCategoryPermission: PERMISSION_REQUIREMENTS.CATEGORIES_CREATE,
      createAttributePermission: PERMISSION_REQUIREMENTS.ATTRIBUTES_CREATE,
      addDetail,
      removeDetail,
      openCreateCategory,
      openCreateAttribute,
      handleCategorySaved,
      handleAttributeSaved,
      handleSubmit,
      close,
      emit,
    }
  },
})
