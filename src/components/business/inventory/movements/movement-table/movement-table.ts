import {
  defineComponent,
  type PropType,
} from 'vue'

import VBadge from '@/components/base/badge/VBadge.vue'
import VButton from '@/components/base/button/VButton.vue'
import VInput from '@/components/base/input/VInput.vue'
import VSelect from '@/components/base/select/VSelect.vue'
import type { SelectOption } from '@/components/base/select/VSelect'
import VColumnFilter from '@/components/base/table/VColumnFilter.vue'
import VTable from '@/components/base/table/VTable.vue'

import type { Movement } from '@/core/movements/entities/view/movement.view'
import { MOVEMENT_REFERENCE_TYPE_LABELS } from '@/core/shared/enums/movement-reference-type.enum'
import {
  MOVEMENT_TYPE_BADGE,
  MOVEMENT_TYPE_LABELS,
} from '@/core/shared/enums/movement-type.enum'

import { formatCurrency } from '@/utils/currency.util'
import { formatDate } from '@/utils/date-formatter.util'

export default defineComponent({
  name: 'MovementTable',

  components: {
    VBadge,
    VButton,
    VInput,
    VSelect,
    VColumnFilter,
    VTable,
  },

  props: {
    movements: {
      type: Array as PropType<Movement[]>,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    typeOptions: {
      type: Array as PropType<SelectOption[]>,
      required: true,
    },
    typeActive: {
      type: Boolean,
      required: true,
    },
    dateFrom: {
      type: String,
      required: true,
    },
    dateTo: {
      type: String,
      required: true,
    },
    dateActive: {
      type: Boolean,
      required: true,
    },
  },

  emits: [
    'update:type',
    'update:dateFrom',
    'update:dateTo',
    'applyDate',
    'clearType',
    'clearDate',
  ],

  setup(_props, { emit }) {
    function typeLabel(type: Movement['type']): string {
      return MOVEMENT_TYPE_LABELS[type]
    }

    function typeBadge(type: Movement['type']): 'success' | 'danger' {
      return MOVEMENT_TYPE_BADGE[type]
    }

    function referenceLabel(movement: Movement): string {
      const typeLabelText =
        MOVEMENT_REFERENCE_TYPE_LABELS[movement.referenceType] ??
        movement.referenceType

      return `${typeLabelText} #${movement.referenceId}`
    }

    return {
      formatCurrency,
      formatDate,
      typeLabel,
      typeBadge,
      referenceLabel,
      emit,
    }
  },
})
