import {
  computed,
  defineComponent,
  reactive,
  ref,
  watch,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VFieldAddButton from '@/components/base/field-add-button/VFieldAddButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VFileUpload from '@/components/base/file-upload/VFileUpload.vue'
import VForm from '@/components/base/form/VForm.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VTextarea from '@/components/base/textarea/VTextarea.vue'

import ProductFormModal from '@/components/business/inventory/products/modals/product-form-modal/product-form-modal.vue'
import type { ProductSavedPayload } from '@/components/business/inventory/products/modals/product-form-modal/product-form-modal'
import SupplierFormModal from '@/components/business/suppliers/modals/supplier-form-modal/supplier-form-modal.vue'
import type { SupplierSavedPayload } from '@/components/business/suppliers/modals/supplier-form-modal/supplier-form-modal'

import { purchases } from '@/composables/purchases/purchases.composable'

import type { Product } from '@/core/products/entities/view/product.view'
import { ProductsService } from '@/core/products/services/products.service'
import type { PurchaseDetailInput } from '@/core/purchases/entities/command/purchase.commands'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import { loadLookupOptions } from '@/core/shared/utils/load-lookup-options.util'
import { LOOKUP_PAGE_SIZE } from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'
import { SuppliersService } from '@/core/suppliers/services/suppliers.service'

import { formatCurrency } from '@/utils/currency.util'
import {
  isValidDateInput,
  todayDateInputValue,
} from '@/utils/date-input.util'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

interface DetailDraft {
  localId: string
  productId: string
  quantity: string
  unitCost: string
}

interface PurchaseFormState {
  supplierId: string
  purchaseDate: string
  observations: string
  documentType: string
  documentSeries: string
  documentNumber: string
  documentIssueDate: string
  documentAmount: string
  documentObservations: string
  details: DetailDraft[]
}

interface PurchaseFieldErrors {
  supplierId?: string
  purchaseDate?: string
  details?: string
}

let detailSequence = 0

function nextLocalId(): string {
  detailSequence += 1

  return `purchase-detail-${detailSequence}`
}

function emptyDetail(): DetailDraft {
  return {
    localId: nextLocalId(),
    productId: '',
    quantity: '1',
    unitCost: '0',
  }
}

export default defineComponent({
  name: 'PurchaseFormModal',

  components: {
    VButton,
    VFieldAddButton,
    VAlert,
    VFileUpload,
    VForm,
    VIcon,
    VInput,
    VModal,
    VSelect,
    VTextarea,
    ProductFormModal,
    SupplierFormModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const { createPurchase } = purchases()
    const suppliersService = SuppliersService.getInstance()
    const productsService = ProductsService.getInstance()

    const form = reactive<PurchaseFormState>({
      supplierId: '',
      purchaseDate: todayDateInputValue(),
      observations: '',
      documentType: '',
      documentSeries: '',
      documentNumber: '',
      documentIssueDate: '',
      documentAmount: '',
      documentObservations: '',
      details: [emptyDetail()],
    })
    const documentFile = ref<File | null>(null)
    const documentFileLabel = computed(() => documentFile.value?.name ?? '')
    const fieldErrors = ref<PurchaseFieldErrors>({})
    const formError = ref('')
    const isSubmitting = ref(false)
    const createdPurchaseNumber = ref<string | null>(null)
    const supplierOptions = ref<SelectOption[]>([])
    const productCatalog = ref<Product[]>([])
    const isProductFormOpen = ref(false)
    const isSupplierFormOpen = ref(false)
    const detailTargetForNewProduct = ref<string | null>(null)

    const productOptions = computed<SelectOption[]>(() =>
      productCatalog.value.map((item) => ({
        label: `${item.name} (${item.sku})`,
        value: String(item.id),
      })),
    )

    const previewTotal = computed(() =>
      form.details.reduce((sum, detail) => {
        const quantity = Number(detail.quantity)
        const unitCost = Number(detail.unitCost)

        if (
          Number.isNaN(quantity) ||
          Number.isNaN(unitCost) ||
          quantity <= 0 ||
          unitCost < 0
        ) {
          return sum
        }

        return sum + quantity * unitCost
      }, 0),
    )

    const canSubmit = computed(
      () => form.supplierId !== '' && form.details.length > 0,
    )

    function findProduct(productId: string): Product | null {
      if (!productId) {
        return null
      }

      return (
        productCatalog.value.find((item) => String(item.id) === productId) ??
        null
      )
    }

    function productAttributesLabel(productId: string): string {
      const product = findProduct(productId)

      if (!product || product.details.length === 0) {
        return ''
      }

      return product.details
        .map((detail) => {
          const name = detail.attribute?.name ?? 'Atributo'

          return `${name}: ${detail.value}`
        })
        .join(' · ')
    }

    async function loadLookups(): Promise<void> {
      const [suppliersResult, productsResult] = await Promise.all([
        loadLookupOptions((page) => suppliersService.getSuppliers({ page, perPage: LOOKUP_PAGE_SIZE })),
        loadLookupOptions((page) => productsService.getProducts({ page, perPage: LOOKUP_PAGE_SIZE })),
      ])

      supplierOptions.value = suppliersResult.items.map((item) => ({
        label: supplierDisplayName(item),
        value: String(item.id),
      }))

      productCatalog.value = productsResult.items
    }

    function resetForm(): void {
      form.supplierId = ''
      form.purchaseDate = todayDateInputValue()
      form.observations = ''
      form.documentType = ''
      form.documentSeries = ''
      form.documentNumber = ''
      form.documentIssueDate = ''
      form.documentAmount = ''
      form.documentObservations = ''
      form.details = [emptyDetail()]
      documentFile.value = null
      fieldErrors.value = {}
      formError.value = ''
      createdPurchaseNumber.value = null
      detailTargetForNewProduct.value = null
      isProductFormOpen.value = false
      isSupplierFormOpen.value = false
    }

    function addDetail(): void {
      form.details.push(emptyDetail())
    }

    function removeDetail(localId: string): void {
      if (form.details.length <= 1) {
        return
      }

      form.details = form.details.filter((detail) => detail.localId !== localId)
    }

    function openCreateProduct(localId: string): void {
      detailTargetForNewProduct.value = localId
      isProductFormOpen.value = true
    }

    function openCreateSupplier(): void {
      isSupplierFormOpen.value = true
    }

    async function handleSupplierSaved(
      payload?: SupplierSavedPayload,
    ): Promise<void> {
      await loadLookups()

      if (payload) {
        form.supplierId = String(payload.id)
      }
    }

    async function handleProductSaved(
      payload?: ProductSavedPayload,
    ): Promise<void> {
      await loadLookups()

      if (!payload) {
        return
      }

      const targetLocalId = detailTargetForNewProduct.value
      const target =
        form.details.find((detail) => detail.localId === targetLocalId) ??
        form.details.find((detail) => !detail.productId) ??
        form.details[0]

      if (target) {
        target.productId = String(payload.id)
      }

      detailTargetForNewProduct.value = null
    }

    function detailSubtotal(detail: DetailDraft): number {
      const quantity = Number(detail.quantity)
      const unitCost = Number(detail.unitCost)

      if (Number.isNaN(quantity) || Number.isNaN(unitCost)) {
        return 0
      }

      return Math.max(0, quantity * unitCost)
    }

    function validate(): boolean {
      const errors: PurchaseFieldErrors = {}

      if (!form.supplierId) {
        errors.supplierId = VALIDATION_MESSAGES.SELECT_REQUIRED(
          FIELD_LABELS.SUPPLIER,
        )
      }

      if (!isValidDateInput(form.purchaseDate)) {
        errors.purchaseDate = VALIDATION_MESSAGES.REQUIRED_FEM(
          FIELD_LABELS.PURCHASE_DATE,
        )
      }

      if (form.details.length === 0) {
        errors.details = VALIDATION_MESSAGES.AT_LEAST_ONE(FIELD_LABELS.A_PRODUCT)
      }

      const seenProducts = new Set<string>()

      for (const detail of form.details) {
        if (!detail.productId) {
          errors.details = VALIDATION_MESSAGES.SELECT_REQUIRED(
            FIELD_LABELS.PRODUCT,
          )
          break
        }

        if (seenProducts.has(detail.productId)) {
          errors.details = VALIDATION_MESSAGES.DUPLICATE('El producto')
          break
        }

        seenProducts.add(detail.productId)

        const quantity = Number(detail.quantity)
        const unitCost = Number(detail.unitCost)

        if (Number.isNaN(quantity) || quantity <= 0) {
          errors.details = VALIDATION_MESSAGES.NUMBER_GT(
            FIELD_LABELS.QUANTITY,
            0,
          )
          break
        }

        if (Number.isNaN(unitCost) || unitCost < 0) {
          errors.details = VALIDATION_MESSAGES.NUMBER_MIN(
            FIELD_LABELS.UNIT_COST,
            0,
          )
          break
        }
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
        supplierId: error.fieldError('supplier_id'),
        purchaseDate: error.fieldError('purchase_date'),
        details: error.fieldError('details'),
      }
    }

    function buildDetails(): PurchaseDetailInput[] {
      return form.details.map((detail) => ({
        productId: Number(detail.productId),
        quantity: Number(detail.quantity),
        unitCost: Number(detail.unitCost),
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

      try {
        const created = await createPurchase({
          supplierId: Number(form.supplierId),
          purchaseDate: form.purchaseDate,
          observations: form.observations.trim() || null,
          details: buildDetails(),
          documentType: form.documentType.trim() || null,
          documentSeries: form.documentSeries.trim() || null,
          documentNumber: form.documentNumber.trim() || null,
          documentIssueDate: form.documentIssueDate || null,
          documentAmount:
            form.documentAmount.trim() !== ''
              ? Number(form.documentAmount)
              : null,
          documentObservations: form.documentObservations.trim() || null,
          documentFile: documentFile.value,
        })

        createdPurchaseNumber.value = created.purchaseNumber
        emit('saved', created.purchaseNumber)
        close()
      } catch (caught) {
        applyApiError(normalizeError(caught))
      } finally {
        isSubmitting.value = false
      }
    }

    watch(
      () => props.modelValue,
      async (isOpen) => {
        if (!isOpen) {
          return
        }

        resetForm()
        await loadLookups()
      },
      { immediate: true },
    )

    function onDocumentFileChange(file: File | null): void {
      documentFile.value = file
    }

    return {
      form,
      fieldErrors,
      formError,
      isSubmitting,
      canSubmit,
      supplierOptions,
      productOptions,
      isProductFormOpen,
      isSupplierFormOpen,
      previewTotal,
      formatCurrency,
      detailSubtotal,
      productAttributesLabel,
      createSupplierPermission: PERMISSION_REQUIREMENTS.SUPPLIERS_CREATE,
      createProductPermission: PERMISSION_REQUIREMENTS.PRODUCTS_CREATE,
      addDetail,
      removeDetail,
      openCreateProduct,
      openCreateSupplier,
      handleSupplierSaved,
      handleProductSaved,
      handleSubmit,
      onDocumentFileChange,
      documentFileLabel,
      close,
      purchasesDocumentsPermission: PERMISSION_REQUIREMENTS.PURCHASES_DOCUMENTS,
      emit,
    }
  },
})
