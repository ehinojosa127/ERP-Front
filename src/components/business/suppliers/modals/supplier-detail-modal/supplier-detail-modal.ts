import {
  computed,
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'

import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  displayValue,
  formatDateTime,
} from '@/utils/date-formatter.util'
import {
  resolveSupplierKind,
  SUPPLIER_KIND_LABELS,
  supplierDisplayName,
  type Supplier,
} from '@/core/suppliers/entities/view/supplier.view'

export interface SupplierDetailModalProps {
  modelValue: boolean
  supplier: Supplier | null
}

export interface SupplierDetailModalEmits {
  'update:modelValue': [value: boolean]
}

export interface SupplierDetailField {
  label: string
  value: string
}

export default defineComponent({
  name: 'SupplierDetailModal',

  components: {
    VBadge,
    VButton,
    VModal,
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

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const title = computed(() => {
      const supplier = props.supplier

      if (!supplier) {
        return 'Detalle del proveedor'
      }

      return displayValue(supplierDisplayName(supplier))
    })

    const kindLabel = computed(() =>
      props.supplier
        ? SUPPLIER_KIND_LABELS[resolveSupplierKind(props.supplier)]
        : '',
    )

    const generalFields = computed<SupplierDetailField[]>(() => {
      const supplier = props.supplier

      if (!supplier) {
        return []
      }

      return [
        { label: 'Código', value: displayValue(supplier.id) },
        { label: 'Razón social', value: displayValue(supplier.companyName) },
        { label: 'RUC', value: displayValue(supplier.ruc) },
        { label: 'Nombre', value: displayValue(supplier.name) },
        { label: 'Apellidos', value: displayValue(supplier.lastname) },
        { label: 'DNI', value: displayValue(supplier.dni) },
        { label: 'Teléfono', value: displayValue(supplier.phoneNumber) },
        { label: 'Ciudad', value: displayValue(supplier.city) },
      ]
    })

    const auditFields = computed<SupplierDetailField[]>(() => {
      const supplier = props.supplier

      if (!supplier) {
        return []
      }

      return [
        { label: 'Creado el', value: formatDateTime(supplier.createdAt) },
        {
          label: 'Creado por',
          value: displayValue(supplier.createdByUsername),
        },
        { label: 'Actualizado el', value: formatDateTime(supplier.updatedAt) },
        {
          label: 'Actualizado por',
          value: displayValue(supplier.updatedByUsername),
        },
      ]
    })

    return {
      emit,
      title,
      kindLabel,
      generalFields,
      auditFields,
      auditPermission: PERMISSION_REQUIREMENTS.AUDIT_VIEW,
    }
  },
})
