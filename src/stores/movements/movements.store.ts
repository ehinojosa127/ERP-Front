import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Movement } from '@/core/movements/entities/view/movement.view'
import { MovementsService } from '@/core/movements/services/movements.service'
import {
  MOVEMENT_TYPE,
  MOVEMENT_TYPE_FILTER_ALL,
  type MovementTypeFilter,
} from '@/core/shared/enums/movement-type.enum'
import { createPaginatedList } from '@/stores/shared/paginated-list'

export const useMovementsStore = defineStore('movements', () => {
  const movementsService = MovementsService.getInstance()
  const typeFilter = ref<MovementTypeFilter>(MOVEMENT_TYPE_FILTER_ALL)
  const dateFromFilter = ref<string | null>(null)
  const dateToFilter = ref<string | null>(null)

  const list = createPaginatedList<Movement>((params) =>
    movementsService.getMovements({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
      type:
        typeFilter.value === MOVEMENT_TYPE_FILTER_ALL
          ? undefined
          : Number(typeFilter.value) === MOVEMENT_TYPE.IN
            ? MOVEMENT_TYPE.IN
            : MOVEMENT_TYPE.OUT,
      dateFrom: dateFromFilter.value ?? undefined,
      dateTo: dateToFilter.value ?? undefined,
    }),
  )

  const hasAdvancedFilters = computed(
    () =>
      typeFilter.value !== MOVEMENT_TYPE_FILTER_ALL ||
      dateFromFilter.value !== null ||
      dateToFilter.value !== null,
  )

  function setTypeFilter(filter: MovementTypeFilter): void {
    if (filter === typeFilter.value) {
      return
    }

    typeFilter.value = filter
    void list.reloadFromFirstPage()
  }

  function setDateRangeFilter(from: string | null, to: string | null): void {
    if (dateFromFilter.value === from && dateToFilter.value === to) {
      return
    }

    dateFromFilter.value = from
    dateToFilter.value = to
    void list.reloadFromFirstPage()
  }

  function clearAdvancedFilters(): void {
    const hadFilters = hasAdvancedFilters.value
    typeFilter.value = MOVEMENT_TYPE_FILTER_ALL
    dateFromFilter.value = null
    dateToFilter.value = null

    if (hadFilters) {
      void list.reloadFromFirstPage()
    }
  }

  return {
    movements: list.items,
    typeFilter,
    dateFromFilter,
    dateToFilter,
    hasAdvancedFilters,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchMovements: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    setTypeFilter,
    setDateRangeFilter,
    clearAdvancedFilters,
  }
})
