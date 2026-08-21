import type { GetCustomerQuery } from '@/core/customers/entities/query/customer.queries'
import {
  toCustomer,
  type Customer,
  type CustomerResponse,
} from '@/core/customers/entities/view/customer.view'
import type { GetCustomerPort } from '@/core/customers/ports/customers.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class GetCustomerUseCase extends SingletonBase implements GetCustomerPort {
  async execute(query: GetCustomerQuery): Promise<Customer> {
    const response = await httpAdapter.get<ApiEnvelope<CustomerResponse>>(
      API_ENDPOINTS.CUSTOMERS.BY_ID(query.id),
    )

    return toCustomer(response.data)
  }
}
