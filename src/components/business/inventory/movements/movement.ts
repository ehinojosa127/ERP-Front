import {
  computed,
  defineComponent,
  onMounted,
  ref,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VInput from '@/components/base/input/VInput.vue'
import VPagination from '@/components/base/pagination/VPagination.vue'
import type { SelectOption } from '@/components/base/select/VSelect'

import MovementTable from '@/components/business/inventory/movements/movement-table/movement-table.vue'

import { movements } from '@/composables/movements/movements.composable'

import {
  MOVEMENT_TYPE,
  MOVEMENT_TYPE_FILTER_ALL,
  MOVEMENT_TYPE_LABELS,
  type MovementTypeFilter,
} from '@/core/shared/enums/movement-type.enum'

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()

  return trimmed || null
}

export default defineComponent({
  name: 'Movement',

  components: {
    VButton,
    VDataState,
    VInput,
    VPagination,
    MovementTable,
  },

  setup() {
    const {
      movements: items,
      typeFilter,
      dateFromFilter,
      dateToFilter,
      hasAdvancedFilters,
      status,
      errorMessage,
      searchTerm,
      currentPage,
      totalPages,
      totalItems,
      fetchMovements,
      setSearchTerm,
      setTypeFilter,
      setDateRangeFilter,
      clearAdvancedFilters,
      setPage,
    } = movements()

    const dateFromDraft = ref('')
    const dateToDraft = ref('')

    const search = computed<string>({
      get: () => searchTerm.value,
      set: (value) => setSearchTerm(value),
    })

    const typeValue = computed<string>({
      get: () => typeFilter.value,
      set: (value) => setTypeFilter(value as MovementTypeFilter),
    })

    const isTypeFilterActive = computed(
      () => typeFilter.value !== MOVEMENT_TYPE_FILTER_ALL,
    )
    const isDateFilterActive = computed(
      () => dateFromFilter.value !== null || dateToFilter.value !== null,
    )

    const typeOptions: SelectOption[] = [
      { label: 'Todos los tipos', value: MOVEMENT_TYPE_FILTER_ALL },
      {
        label: MOVEMENT_TYPE_LABELS[MOVEMENT_TYPE.IN],
        value: String(MOVEMENT_TYPE.IN),
      },
      {
        label: MOVEMENT_TYPE_LABELS[MOVEMENT_TYPE.OUT],
        value: String(MOVEMENT_TYPE.OUT),
      },
    ]

    function syncDrafts(): void {
      dateFromDraft.value = dateFromFilter.value ?? ''
      dateToDraft.value = dateToFilter.value ?? ''
    }

    function applyDateFilter(): void {
      setDateRangeFilter(
        normalizeDate(dateFromDraft.value),
        normalizeDate(dateToDraft.value),
      )
    }

    function clearTypeFilter(): void {
      setTypeFilter(MOVEMENT_TYPE_FILTER_ALL)
    }

    function clearDateFilter(): void {
      dateFromDraft.value = ''
      dateToDraft.value = ''
      setDateRangeFilter(null, null)
    }

    function clearAllAdvancedFilters(): void {
      dateFromDraft.value = ''
      dateToDraft.value = ''
      clearAdvancedFilters()
    }

    function handleRetry(): void {
      void fetchMovements()
    }

    onMounted(() => {
      syncDrafts()
      handleRetry()
    })

    return {
      movements: items,
      errorMessage,
      currentPage,
      totalPages,
      totalItems,
      search,
      typeValue,
      typeOptions,
      dateFromDraft,
      dateToDraft,
      isTypeFilterActive,
      isDateFilterActive,
      hasAdvancedFilters,
      listStatus: status,
      handleRetry,
      setPage,
      applyDateFilter,
      clearTypeFilter,
      clearDateFilter,
      clearAllAdvancedFilters,
    }
  },
})
