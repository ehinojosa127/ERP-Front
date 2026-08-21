/** Envoltorio estándar de `erp-api`: `{ message, data }`. */
export interface ApiEnvelope<TData> {
  message: string
  data: TData
}

/** Cuerpo de error de Laravel. */
export interface ApiErrorPayload {
  message?: string
  errors?: Record<string, string[]>
}

/** Paginador de Laravel. */
export interface LaravelPaginator<TItem> {
  data: TItem[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResult<TItem> {
  items: TItem[]
  page: number
  pageCount: number
  pageSize: number
  total: number
}

export interface PaginationQuery {
  page?: number
  perPage?: number
  search?: string
}
