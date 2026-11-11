import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'

/** Load every page so growing catalogues are not silently limited to 100 options. */
export async function loadLookupOptions<T>(
  fetchPage: (page: number) => Promise<PaginatedResult<T>>,
): Promise<PaginatedResult<T>> {
  const first = await fetchPage(1)
  const items = [...first.items]
  for (let page = 2; page <= first.pageCount; page++) {
    const result = await fetchPage(page)
    items.push(...result.items)
  }
  return { ...first, items }
}
