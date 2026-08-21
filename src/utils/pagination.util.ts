import type {
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'

const DEFAULT_PAGE = 1

function isPaginator<TItem>(
  payload: TItem[] | LaravelPaginator<TItem>,
): payload is LaravelPaginator<TItem> {
  return !Array.isArray(payload) && Array.isArray(payload.data)
}

/**
 * Acepta tanto una lista plana como un paginador de Laravel, de modo que los
 * módulos no cambian cuando el backend añada paginación.
 */
export function toPaginatedResult<TItem>(
  payload: TItem[] | LaravelPaginator<TItem>,
): PaginatedResult<TItem> {
  if (isPaginator(payload)) {
    return {
      items: payload.data,
      page: payload.current_page,
      pageCount: payload.last_page,
      pageSize: payload.per_page,
      total: payload.total,
    }
  }

  return {
    items: payload,
    page: DEFAULT_PAGE,
    pageCount: DEFAULT_PAGE,
    pageSize: payload.length,
    total: payload.length,
  }
}
