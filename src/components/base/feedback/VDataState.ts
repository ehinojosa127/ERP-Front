import { defineComponent, type PropType } from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VEmptyState from '@/components/base/empty-state/VEmptyState.vue'
import VLoader from '@/components/base/loading/VLoader.vue'

import {
  REQUEST_STATUS,
  type RequestStatus,
} from '@/core/shared/enums/request-status.enum'

export default defineComponent({
  name: 'VDataState',

  components: {
    VButton,
    VEmptyState,
    VLoader,
  },

  props: {
    status: { type: String as PropType<RequestStatus>, required: true },
    errorMessage: { type: String },
    emptyTitle: { type: String, default: 'Sin resultados' },
    emptyDescription: {
      type: String,
      default: 'No hay información para mostrar con los filtros actuales.',
    },
    loadingLabel: { type: String, default: 'Cargando…' },
  },

  emits: ['retry'],

  setup() {
    const requestStatus = REQUEST_STATUS

    return { requestStatus }
  },
})
