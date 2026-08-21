import { ref, type Ref } from 'vue'
import {
  DEFAULT_PAGE_SIZE,
  FIRST_PAGE,
} from '@/core/shared/constants/pagination.constant'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import {
  REQUEST_STATUS,
  type RequestStatus,
} from '@/core/shared/enums/request-status.enum'
import { debounce } from '@/utils/debounce.util'
import { normalizeError } from '@/utils/error-normalizer.util'

export interface PaginatedListParams {
  page: number
  perPage: number
  search: string
}

export type PaginatedListFetcher<TItem> = (
  params: PaginatedListParams,
) => Promise<PaginatedResult<TItem>>

/**
 * Estado de listado paginado y buscado en el servidor, compartido por todos los
 * módulos para no repetir la misma mecánica en cada store.
 *
 * La búsqueda y los filtros viajan siempre a la API: el cliente nunca recorta
 * ni filtra la colección que ya tiene en memoria, porque solo tiene la página
 * actual. Cambiar el término reinicia la paginación y se aplica con retardo
 * para no lanzar una petición por tecla.
 */
export function createPaginatedList<TItem>(fetcher: PaginatedListFetcher<TItem>) {
  const items = ref([]) as Ref<TItem[]>
  const status = ref<RequestStatus>(REQUEST_STATUS.IDLE)
  const errorMessage = ref('')
  const searchTerm = ref('')
  const currentPage = ref(FIRST_PAGE)
  const pageSize = ref(DEFAULT_PAGE_SIZE)
  const totalItems = ref(0)
  const totalPages = ref(FIRST_PAGE)

  async function load(): Promise<void> {
    status.value = REQUEST_STATUS.LOADING
    errorMessage.value = ''

    try {
      const result = await fetcher({
        page: currentPage.value,
        perPage: pageSize.value,
        search: searchTerm.value.trim(),
      })

      items.value = result.items
      totalItems.value = result.total
      totalPages.value = Math.max(result.pageCount, FIRST_PAGE)

      // Al borrar el último registro de la última página el servidor devuelve
      // una página vacía: se retrocede a la última con datos.
      if (result.total > 0 && result.items.length === 0 && currentPage.value > totalPages.value) {
        currentPage.value = totalPages.value

        return load()
      }

      currentPage.value = result.page
      status.value =
        result.items.length > 0 ? REQUEST_STATUS.SUCCESS : REQUEST_STATUS.EMPTY
    } catch (caught) {
      items.value = []
      totalItems.value = 0
      totalPages.value = FIRST_PAGE
      errorMessage.value = normalizeError(caught).message
      status.value = REQUEST_STATUS.ERROR
    }
  }

  const loadDebounced = debounce(() => {
    void load()
  })

  function setPage(page: number): void {
    const target = Math.min(Math.max(page, FIRST_PAGE), totalPages.value)

    if (target === currentPage.value) {
      return
    }

    currentPage.value = target
    void load()
  }

  /** Vuelve a la primera página: el término afecta al total de resultados. */
  function setSearchTerm(term: string): void {
    if (term === searchTerm.value) {
      return
    }

    searchTerm.value = term
    currentPage.value = FIRST_PAGE
    loadDebounced()
  }

  /** Recarga inmediata; cancela cualquier búsqueda pendiente de aplicarse. */
  function reload(): Promise<void> {
    loadDebounced.cancel()

    return load()
  }

  /** Reinicia la paginación tras cambiar un filtro distinto de la búsqueda. */
  function reloadFromFirstPage(): Promise<void> {
    currentPage.value = FIRST_PAGE

    return reload()
  }

  return {
    items,
    status,
    errorMessage,
    searchTerm,
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    setPage,
    setSearchTerm,
    reload,
    reloadFromFirstPage,
  }
}
