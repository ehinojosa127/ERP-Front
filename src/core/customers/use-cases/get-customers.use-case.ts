import type { GetCustomersQuery } from '@/core/customers/entities/query/customer.queries'
import {
  toCustomer,
  type Customer,
  type CustomerResponse,
} from '@/core/customers/entities/view/customer.view'
import type { GetCustomersPort } from '@/core/customers/ports/customers.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'

type CustomersListResponse =
  | CustomerResponse[]
  | LaravelPaginator<CustomerResponse>

export class GetCustomersUseCase
  extends SingletonBase
  implements GetCustomersPort
{
  async execute(query: GetCustomersQuery): Promise<PaginatedResult<Customer>> {
    const response = await httpAdapter.get<ApiEnvelope<CustomersListResponse>>(
      API_ENDPOINTS.CUSTOMERS.BASE,
      {
        params: {
          search: query.search,
          page: query.page,
          per_page: query.perPage,
        },
      },
    )

    const paginated = toPaginatedResult(response.data)

    return {
      ...paginated,
      items: paginated.items.map(toCustomer),
    }
  }
}
