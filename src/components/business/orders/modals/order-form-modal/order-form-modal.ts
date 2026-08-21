import { computed, defineComponent, reactive, ref, watch, type PropType } from 'vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VButton from '@/components/base/button/VButton.vue'
import VFieldAddButton from '@/components/base/field-add-button/VFieldAddButton.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VForm from '@/components/base/form/VForm.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VInput from '@/components/base/input/VInput.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import VTextarea from '@/components/base/textarea/VTextarea.vue'
import CustomerFormModal from '@/components/business/customers/modals/customer-form-modal/customer-form-modal.vue'
import type { CustomerSavedPayload } from '@/components/business/customers/modals/customer-form-modal/customer-form-modal'
import ProductFormModal from '@/components/business/inventory/products/modals/product-form-modal/product-form-modal.vue'
import type { ProductSavedPayload } from '@/components/business/inventory/products/modals/product-form-modal/product-form-modal'
import SupplierFormModal from '@/components/business/suppliers/modals/supplier-form-modal/supplier-form-modal.vue'
import type { SupplierSavedPayload } from '@/components/business/suppliers/modals/supplier-form-modal/supplier-form-modal'
import { BillingService } from '@/core/billing/services/billing.service'
import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import { CustomersService } from '@/core/customers/services/customers.service'
import type { OrderDetailInput } from '@/core/orders/entities/command/order.commands'
import type { Order } from '@/core/orders/entities/view/order.view'
import type { Product } from '@/core/products/entities/view/product.view'
import { ProductsService } from '@/core/products/services/products.service'
import type { ApiError } from '@/core/shared/entities/api-error.entity'
import {
  FIRST_PAGE,
  LOOKUP_PAGE_SIZE,
} from '@/core/shared/constants/pagination.constant'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { permissions } from '@/composables/auth/permissions.composable'
import { orders } from '@/composables/orders/orders.composable'
import {
  FULFILLMENT_TYPE,
  FULFILLMENT_TYPE_LABELS,
  type FulfillmentType,
} from '@/core/shared/enums/fulfillment-type.enum'
import { supplierDisplayName } from '@/core/suppliers/entities/view/supplier.view'
import { SuppliersService } from '@/core/suppliers/services/suppliers.service'
import { formatCurrency } from '@/utils/currency.util'
import {
  isValidDateInput,
  todayDateInputValue,
  toDateInputValue,
} from '@/utils/date-input.util'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  FIELD_LABELS,
  VALIDATION_MESSAGES,
} from '@/utils/validation-messages.util'

export interface OrderFormModalProps {
  modelValue: boolean
  order: Order | null
}

export interface OrderFormModalEmits {
  'update:modelValue': [value: boolean]
  saved: [orderNumber?: string]
}

interface DetailDraft {
  localId: string
  productId: string
  productName: string
  useExternalProduct: boolean
  quantity: string
  unitPrice: string
  observations: string
  fulfillmentType: FulfillmentType
  supplierId: string
}

interface OrderFormState {
  customerId: string
  orderDate: string
  observations: string
  documentKind: string
  details: DetailDraft[]
}

interface OrderFieldErrors {
  customerId?: string
  orderDate?: string
  details?: string
}

let detailSequence = 0

function nextLocalId(): string {
  detailSequence += 1

  return `order-detail-${detailSequence}`
}

function emptyDetail(): DetailDraft {
  return {
    localId: nextLocalId(),
    productId: '',
    productName: '',
    useExternalProduct: false,
    quantity: '1',
    unitPrice: '0',
    observations: '',
    fulfillmentType: FULFILLMENT_TYPE.STOCK,
    supplierId: '',
  }
}

export default defineComponent({
  name: 'OrderFormModal',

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
    CustomerFormModal,
    ProductFormModal,
    SupplierFormModal,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    order: { type: Object as PropType<Order | null>, required: true },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
  const { createOrder, updateOrder } = orders()
  const billingService = BillingService.getInstance()
  const { hasPermissions } = permissions()
  const customersService = CustomersService.getInstance()
  const productsService = ProductsService.getInstance()
  const suppliersService = SuppliersService.getInstance()

  const form = reactive<OrderFormState>({
    customerId: '',
    orderDate: todayDateInputValue(),
    observations: '',
    documentKind: 'sales_note',
    details: [emptyDetail()],
  })
  const fieldErrors = ref<OrderFieldErrors>({})
  const formError = ref('')
  const isSubmitting = ref(false)
  const customerOptions = ref<SelectOption[]>([])
  const supplierOptions = ref<SelectOption[]>([])
  const productCatalog = ref<Product[]>([])
  const isCustomerFormOpen = ref(false)
  const isProductFormOpen = ref(false)
  const isSupplierFormOpen = ref(false)
  const detailTargetForNewProduct = ref<string | null>(null)
  const detailTargetForNewSupplier = ref<string | null>(null)

  const billingNotice = ref('')

  const canIssueDocument = computed(() =>
    hasPermissions(PERMISSION_REQUIREMENTS.ORDERS_CREATE),
  )

  const canSubmitBilling = computed(() =>
    hasPermissions(PERMISSION_REQUIREMENTS.BILLING_ISSUE),
  )

  const documentKindOptions = ref<SelectOption[]>([
    { label: 'Nota de venta (interna)', value: 'sales_note' },
    { label: 'Boleta electrónica', value: 'receipt' },
  ])

  const isEditing = computed(() => props.order !== null)
  const title = computed(() =>
    isEditing.value ? 'Editar pedido' : 'Nuevo pedido',
  )
  const submitLabel = computed(() =>
    isEditing.value ? 'Guardar cambios' : 'Crear pedido',
  )

  const fulfillmentOptions: SelectOption[] = [
    {
      label: FULFILLMENT_TYPE_LABELS[FULFILLMENT_TYPE.STOCK],
      value: FULFILLMENT_TYPE.STOCK,
    },
    {
      label: FULFILLMENT_TYPE_LABELS[FULFILLMENT_TYPE.SUPPLIER],
      value: FULFILLMENT_TYPE.SUPPLIER,
    },
  ]

  const productOptions = computed<SelectOption[]>(() =>
    productCatalog.value.map((item) => ({
      label: `${item.name} (${item.sku})`,
      value: String(item.id),
    })),
  )

  const previewTotal = computed(() =>
    form.details.reduce((sum, detail) => {
      const quantity = Number(detail.quantity)
      const unitPrice = Number(detail.unitPrice)

      if (
        Number.isNaN(quantity) ||
        Number.isNaN(unitPrice) ||
        quantity <= 0 ||
        unitPrice < 0
      ) {
        return sum
      }

      return sum + quantity * unitPrice
    }, 0),
  )

  const canSubmit = computed(
    () => form.customerId !== '' && form.details.length > 0,
  )

  function findProduct(productId: string): Product | null {
    if (!productId) {
      return null
    }

    return (
      productCatalog.value.find((item) => String(item.id) === productId) ?? null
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

  function productStockLabel(productId: string): string {
    const product = findProduct(productId)

    if (!product) {
      return ''
    }

    return `Stock: ${product.stock} · Precio venta: ${formatCurrency(product.salePrice)} · SKU: ${product.sku}`
  }

  function onProductChange(detail: DetailDraft): void {
    const product = findProduct(detail.productId)

    if (!product) {
      return
    }

    detail.unitPrice = String(product.salePrice)
    detail.productName = ''
    detail.useExternalProduct = false
  }

  function onFulfillmentChange(detail: DetailDraft): void {
    if (detail.fulfillmentType === FULFILLMENT_TYPE.STOCK) {
      detail.supplierId = ''
      detail.useExternalProduct = false
      detail.productName = ''
      return
    }

    if (detail.useExternalProduct) {
      detail.productId = ''
    }
  }

  function toggleExternalProduct(detail: DetailDraft): void {
    detail.useExternalProduct = !detail.useExternalProduct

    if (detail.useExternalProduct) {
      detail.productId = ''
      detail.fulfillmentType = FULFILLMENT_TYPE.SUPPLIER
      return
    }

    detail.productName = ''
  }

  async function loadLookups(): Promise<void> {
    const [customersResult, productsResult, suppliersResult] =
      await Promise.all([
        customersService.getCustomers({
          page: FIRST_PAGE,
          perPage: LOOKUP_PAGE_SIZE,
        }),
        productsService.getProducts({
          page: FIRST_PAGE,
          perPage: LOOKUP_PAGE_SIZE,
        }),
        suppliersService.getSuppliers({
          page: FIRST_PAGE,
          perPage: LOOKUP_PAGE_SIZE,
        }),
      ])

    customerOptions.value = customersResult.items.map((item: Customer) => ({
      label: customerFullName(item),
      value: String(item.id),
    }))

    productCatalog.value = productsResult.items

    supplierOptions.value = suppliersResult.items.map((item) => ({
      label: supplierDisplayName(item),
      value: String(item.id),
    }))

    try {
      const capabilities = await billingService.getIssuerCapabilities()
      const options: SelectOption[] = [
        { label: 'Nota de venta (interna)', value: 'sales_note' },
      ]
      if (canSubmitBilling.value && capabilities.canIssueReceipt) {
        options.push({ label: 'Boleta electrónica', value: 'receipt' })
      }
      if (canSubmitBilling.value && capabilities.canIssueInvoice) {
        options.push({ label: 'Factura electrónica', value: 'invoice' })
      }
      documentKindOptions.value = options
      if (!options.some((option) => option.value === form.documentKind)) {
        form.documentKind = 'sales_note'
      }
    } catch {
      documentKindOptions.value = canSubmitBilling.value
        ? [
            { label: 'Nota de venta (interna)', value: 'sales_note' },
            { label: 'Boleta electrónica', value: 'receipt' },
          ]
        : [{ label: 'Nota de venta (interna)', value: 'sales_note' }]
      if (!documentKindOptions.value.some((option) => option.value === form.documentKind)) {
        form.documentKind = 'sales_note'
      }
    }
  }

  function populateFromOrder(order: Order): void {
    form.customerId = String(order.customerId)
    form.orderDate = toDateInputValue(order.orderDate)
    form.observations = order.observations ?? ''
    form.details =
      order.details.length > 0
        ? order.details.map((detail) => ({
            localId: nextLocalId(),
            productId: detail.productId ? String(detail.productId) : '',
            productName: detail.productId ? '' : detail.productName,
            useExternalProduct: detail.productId === null,
            quantity: String(detail.quantity),
            unitPrice: String(detail.unitPrice),
            observations: detail.observations ?? '',
            fulfillmentType: detail.fulfillmentType,
            supplierId: detail.supplierId ? String(detail.supplierId) : '',
          }))
        : [emptyDetail()]
  }

  function resetForm(): void {
    const current = props.order

    if (current) {
      populateFromOrder(current)
    } else {
      form.customerId = ''
      form.orderDate = todayDateInputValue()
      form.observations = ''
      form.documentKind = 'sales_note'
      form.details = [emptyDetail()]
    }

    fieldErrors.value = {}
    formError.value = ''
    billingNotice.value = ''
    isCustomerFormOpen.value = false
    isProductFormOpen.value = false
    isSupplierFormOpen.value = false
    detailTargetForNewProduct.value = null
    detailTargetForNewSupplier.value = null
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

  function openCreateCustomer(): void {
    isCustomerFormOpen.value = true
  }

  function openCreateProduct(localId: string): void {
    detailTargetForNewProduct.value = localId
    isProductFormOpen.value = true
  }

  function openCreateSupplier(localId: string): void {
    detailTargetForNewSupplier.value = localId
    isSupplierFormOpen.value = true
  }

  async function handleCustomerSaved(
    payload?: CustomerSavedPayload,
  ): Promise<void> {
    await loadLookups()

    if (payload) {
      form.customerId = String(payload.id)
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
      form.details.find(
        (detail) => !detail.useExternalProduct && !detail.productId,
      ) ??
      form.details[0]

    if (target && !target.useExternalProduct) {
      target.productId = String(payload.id)
      onProductChange(target)
    }

    detailTargetForNewProduct.value = null
  }

  async function handleSupplierSaved(
    payload?: SupplierSavedPayload,
  ): Promise<void> {
    await loadLookups()

    if (!payload) {
      return
    }

    const targetLocalId = detailTargetForNewSupplier.value
    const target =
      form.details.find((detail) => detail.localId === targetLocalId) ??
      form.details.find(
        (detail) =>
          detail.fulfillmentType === FULFILLMENT_TYPE.SUPPLIER &&
          !detail.supplierId,
      ) ??
      form.details[0]

    if (target) {
      target.fulfillmentType = FULFILLMENT_TYPE.SUPPLIER
      target.supplierId = String(payload.id)
    }

    detailTargetForNewSupplier.value = null
  }

  function detailSubtotal(detail: DetailDraft): number {
    const quantity = Number(detail.quantity)
    const unitPrice = Number(detail.unitPrice)

    if (Number.isNaN(quantity) || Number.isNaN(unitPrice)) {
      return 0
    }

    return Math.max(0, quantity * unitPrice)
  }

  function validate(): boolean {
    const errors: OrderFieldErrors = {}

    if (!form.customerId) {
      errors.customerId = VALIDATION_MESSAGES.SELECT_REQUIRED(
        FIELD_LABELS.CUSTOMER,
      )
    }

    if (!isValidDateInput(form.orderDate)) {
      errors.orderDate = VALIDATION_MESSAGES.REQUIRED_FEM(
        FIELD_LABELS.ORDER_DATE,
      )
    }

    if (form.details.length === 0) {
      errors.details = VALIDATION_MESSAGES.AT_LEAST_ONE(FIELD_LABELS.A_PRODUCT)
    }

    for (const detail of form.details) {
      if (
        detail.fulfillmentType !== FULFILLMENT_TYPE.STOCK &&
        detail.fulfillmentType !== FULFILLMENT_TYPE.SUPPLIER
      ) {
        errors.details = VALIDATION_MESSAGES.SELECT_REQUIRED(
          FIELD_LABELS.FULFILLMENT_TYPE,
        )
        break
      }

      if (detail.fulfillmentType === FULFILLMENT_TYPE.STOCK) {
        if (!detail.productId) {
          errors.details = VALIDATION_MESSAGES.SELECT_REQUIRED(
            FIELD_LABELS.PRODUCT,
          )
          break
        }
      } else if (detail.useExternalProduct || !detail.productId) {
        if (!detail.productName.trim()) {
          errors.details = VALIDATION_MESSAGES.REQUIRED(
            FIELD_LABELS.PRODUCT_NAME,
          )
          break
        }

        if (!detail.supplierId) {
          errors.details = VALIDATION_MESSAGES.SELECT_REQUIRED(
            FIELD_LABELS.SUPPLIER,
          )
          break
        }
      } else if (!detail.supplierId) {
        errors.details = VALIDATION_MESSAGES.SELECT_REQUIRED(
          FIELD_LABELS.SUPPLIER,
        )
        break
      }

      const quantity = Number(detail.quantity)
      const unitPrice = Number(detail.unitPrice)

      if (Number.isNaN(quantity) || quantity <= 0) {
        errors.details = VALIDATION_MESSAGES.NUMBER_GT(FIELD_LABELS.QUANTITY, 0)
        break
      }

      if (Number.isNaN(unitPrice) || unitPrice < 0) {
        errors.details = VALIDATION_MESSAGES.NUMBER_MIN(
          FIELD_LABELS.UNIT_PRICE,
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
      customerId: error.fieldError('customer_id'),
      orderDate: error.fieldError('order_date'),
      details: error.fieldError('details'),
    }
  }

  function buildDetails(): OrderDetailInput[] {
    return form.details.map((detail) => {
      const isExternal =
        detail.fulfillmentType === FULFILLMENT_TYPE.SUPPLIER &&
        (detail.useExternalProduct || !detail.productId)

      return {
        productId: isExternal ? null : Number(detail.productId),
        productName: isExternal ? detail.productName.trim() : null,
        quantity: Number(detail.quantity),
        unitPrice: Number(detail.unitPrice),
        observations: detail.observations.trim() || null,
        fulfillmentType: detail.fulfillmentType,
        supplierId:
          detail.fulfillmentType === FULFILLMENT_TYPE.SUPPLIER
            ? Number(detail.supplierId)
            : null,
      }
    })
  }

  function close(): void {
    emit('update:modelValue', false)
  }

  async function handleSubmit(): Promise<void> {
    if (isSubmitting.value || !validate()) {
      return
    }

    if (
      (form.documentKind === 'invoice' || form.documentKind === 'receipt') &&
      !canSubmitBilling.value
    ) {
      formError.value =
        'No tienes permiso para emitir boletas o facturas. Usa una nota de venta o solicita el permiso de emisión.'
      return
    }

    isSubmitting.value = true
    formError.value = ''
    billingNotice.value = ''

    const payload = {
      customerId: Number(form.customerId),
      orderDate: form.orderDate,
      observations: form.observations.trim() || null,
      details: buildDetails(),
      documentKind: form.documentKind || null,
    }

    try {
      const current = props.order

      if (current) {
        const updated = await updateOrder({ ...payload, id: current.id })
        emit('saved', updated.orderNumber)
      } else {
        const created = await createOrder(payload)
        if (created.billingError) {
          billingNotice.value = `Pedido creado. Facturación: ${created.billingError}`
        } else if (created.billing?.sunatRejected) {
          billingNotice.value = `Pedido creado. SUNAT rechazó el comprobante: ${created.billing.sunatMessage ?? 'Revisar detalle en facturación.'}`
        } else if (created.billing?.warning) {
          billingNotice.value = `Pedido creado. ${created.billing.warning}`
        } else if (created.billing?.document || created.billing?.salesNote) {
          billingNotice.value = 'Pedido y comprobante registrados correctamente.'
        }
        emit('saved', created.order.orderNumber)
      }

      if (!billingNotice.value) {
        close()
        return
      }

      close()
    } catch (caught) {
      applyApiError(normalizeError(caught))
    } finally {
      isSubmitting.value = false
    }
  }

  watch(
    () => [props.modelValue, props.order] as const,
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
    billingNotice,
    isSubmitting,
    canSubmit,
    canIssueDocument,
    canSubmitBilling,
    documentKindOptions,
    isEditing,
    title,
    submitLabel,
    customerOptions,
    supplierOptions,
    productOptions,
    fulfillmentOptions,
    isCustomerFormOpen,
    isProductFormOpen,
    isSupplierFormOpen,
    previewTotal,
    formatCurrency,
    detailSubtotal,
    productAttributesLabel,
    productStockLabel,
    createCustomerPermission: PERMISSION_REQUIREMENTS.CUSTOMERS_CREATE,
    createProductPermission: PERMISSION_REQUIREMENTS.PRODUCTS_CREATE,
    createSupplierPermission: PERMISSION_REQUIREMENTS.SUPPLIERS_CREATE,
    onProductChange,
    onFulfillmentChange,
    toggleExternalProduct,
    addDetail,
    removeDetail,
    openCreateCustomer,
    openCreateProduct,
    openCreateSupplier,
    handleCustomerSaved,
    handleProductSaved,
    handleSupplierSaved,
    handleSubmit,
    close,
    FULFILLMENT_TYPE,
    emit,
  }
  },
})
