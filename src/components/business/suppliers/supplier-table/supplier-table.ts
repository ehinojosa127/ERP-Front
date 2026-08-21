import {
  computed,
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VIcon from '@/components/base/icon/VIcon.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VColumnFilter from '@/components/base/table/VColumnFilter.vue'
import VTable from '@/components/base/table/VTable.vue'
import VTooltip from '@/components/base/tooltip/VTooltip.vue'

import { displayValue } from '@/utils/date-formatter.util'
import { PERMISSION_REQUIREMENTS } from '@/core/shared/constants/permissions.constant'
import {
  resolveSupplierKind,
  SUPPLIER_KIND,
  SUPPLIER_KIND_LABELS,
  supplierDisplayName,
  type Supplier,
  type SupplierKind,
} from '@/core/suppliers/entities/view/supplier.view'

export interface SupplierTableProps {
  suppliers: readonly Supplier[]
  kind: string
  kindOptions: readonly SelectOption[]
  kindActive: boolean
}

export interface SuppliersTableEmits {
  'update:kind': [value: string]
  clearKind: []
  view: [supplier: Supplier]
  edit: [supplier: Supplier]
  delete: [supplier: Supplier]
}

export interface SupplierRow {
  supplier: Supplier
  displayName: string
  kind: SupplierKind
  kindLabel: string
  isCompany: boolean
  ruc: string
  dni: string
  phoneNumber: string
  city: string
}

export default defineComponent({
  name: 'SupplierTable',

  components: {
    VBadge,
    VButton,
    VIcon,
    VSelect,
    VColumnFilter,
    VTable,
    VTooltip,
  },

  props: {
    suppliers: {
      type: Array as PropType<readonly Supplier[]>,
      required: true,
    },
    kind: {
      type: String,
      required: true,
    },
    kindOptions: {
      type: Array as PropType<readonly SelectOption[]>,
      required: true,
    },
    kindActive: {
      type: Boolean,
      required: true,
    },
  },

  emits: ['update:kind', 'clearKind', 'view', 'edit', 'delete'],

  setup(props, { emit }) {
    const rows = computed<SupplierRow[]>(() =>
      props.suppliers.map((supplier) => {
        const kind = resolveSupplierKind(supplier)

        return {
          supplier,
          displayName: displayValue(supplierDisplayName(supplier)),
          kind,
          kindLabel: SUPPLIER_KIND_LABELS[kind],
          isCompany: kind === SUPPLIER_KIND.COMPANY,
          ruc: displayValue(supplier.ruc),
          dni: displayValue(supplier.dni),
          phoneNumber: displayValue(supplier.phoneNumber),
          city: displayValue(supplier.city),
        }
      }),
    )

    return {
      emit,
      rows,
      updatePermission: PERMISSION_REQUIREMENTS.SUPPLIERS_UPDATE,
      deletePermission: PERMISSION_REQUIREMENTS.SUPPLIERS_DELETE,
    }
  },
})
