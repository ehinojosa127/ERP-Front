import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'
import type { GetSuppliersQuery } from '@/core/suppliers/entities/query/supplier.queries'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'
import type { GetSuppliersPort } from '@/core/suppliers/ports/suppliers.ports'

type SuppliersListResponse =
  | SupplierResponse[]
  | LaravelPaginator<SupplierResponse>

export class GetSuppliersUseCase
  extends SingletonBase
  implements GetSuppliersPort
{
  async execute(query: GetSuppliersQuery): Promise<PaginatedResult<Supplier>> {
    const response = await httpAdapter.get<ApiEnvelope<SuppliersListResponse>>(
      API_ENDPOINTS.SUPPLIERS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
          kind: query.kind,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toSupplier),
    }
  }
}
