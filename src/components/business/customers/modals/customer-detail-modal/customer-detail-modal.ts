import {
  computed,
  defineComponent,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'
import VText from '@/components/base/text/VText.vue'

import type { Customer } from '@/core/customers/entities/view/customer.view'
import { customerFullName } from '@/core/customers/entities/view/customer.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'

import {
  displayValue,
  formatDateTime,
} from '@/utils/date-formatter.util'

export interface CustomerDetailModalProps {
  modelValue: boolean
  customer: Customer | null
}

export interface CustomerDetailModalEmits {
  'update:modelValue': [value: boolean]
}

export interface CustomerDetailField {
  label: string
  value: string
}

export default defineComponent({
  name: 'CustomerDetailModal',

  components: {
    VButton,
    VModal,
    VText,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    customer: {
      type: Object as PropType<Customer | null>,
      required: true,
    },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const title = computed(() =>
      props.customer ? customerFullName(props.customer) : 'Detalle del cliente',
    )

    const generalFields = computed<CustomerDetailField[]>(() => {
      const customer = props.customer

      if (!customer) {
        return []
      }

      return [
        { label: 'Código', value: displayValue(customer.id) },
        { label: 'Nombre', value: displayValue(customer.name) },
        { label: 'Apellidos', value: displayValue(customer.lastname) },
        { label: 'DNI', value: displayValue(customer.dni) },
        { label: 'Teléfono', value: displayValue(customer.phoneNumber) },
        { label: 'Ciudad', value: displayValue(customer.city) },
        {
          label: 'Agencia destino',
          value: displayValue(customer.agencyDestination),
        },
      ]
    })

    const auditFields = computed<CustomerDetailField[]>(() => {
      const customer = props.customer

      if (!customer) {
        return []
      }

      return [
        { label: 'Creado el', value: formatDateTime(customer.createdAt) },
        {
          label: 'Creado por',
          value: displayValue(customer.createdByUsername),
        },
        { label: 'Actualizado el', value: formatDateTime(customer.updatedAt) },
        {
          label: 'Actualizado por',
          value: displayValue(customer.updatedByUsername),
        },
      ]
    })

    return {
      emit,
      title,
      generalFields,
      auditFields,
      auditPermission: PERMISSION_REQUIREMENTS.AUDIT_VIEW,
    }
  },
})
