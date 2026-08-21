import {
  defineComponent,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import {
  customerFullName,
  type Customer,
} from '@/core/customers/entities/view/customer.view'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import { displayValue } from '@/utils/date-formatter.util'

export interface CustomersTableColumn {
  label: string
  alignCenter?: boolean
}

export const CUSTOMER_TABLE_COLUMNS: readonly CustomersTableColumn[] = [
  { label: 'Cliente' },
  { label: 'DNI' },
  { label: 'Teléfono' },
  { label: 'Ciudad' },
  { label: 'Agencia destino' },
  { label: 'Acciones', alignCenter: true },
]

export default defineComponent({
  name: 'CustomerTable',

  components: {
    VButton,
    VIcon,
    VTable,
    VTooltip,
  },

  props: {
    customers: {
      type: Array as PropType<readonly Customer[]>,
      required: true,
    },
  },

  emits: ['view', 'edit', 'delete'],

  setup() {
    function fullName(customer: Customer): string {
      return displayValue(customerFullName(customer))
    }

    return {
      columns: CUSTOMER_TABLE_COLUMNS,
      fullName,
      displayValue,
      updatePermission: PERMISSION_REQUIREMENTS.CUSTOMERS_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.CUSTOMERS_DELETE,
    }
  },
})
