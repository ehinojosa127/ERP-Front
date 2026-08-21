import type { UpdateCustomerCommand } from '@/core/customers/entities/command/customer.commands'
import {
  toCustomer,
  type Customer,
  type CustomerResponse,
} from '@/core/customers/entities/view/customer.view'
import type { UpdateCustomerPort } from '@/core/customers/ports/customers.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class UpdateCustomerUseCase
  extends SingletonBase
  implements UpdateCustomerPort
{
  async execute(command: UpdateCustomerCommand): Promise<Customer> {
    const response = await httpAdapter.put<ApiEnvelope<CustomerResponse>>(
      API_ENDPOINTS.CUSTOMERS.BY_ID(command.id),
      {
        name: command.name,
        lastname: command.lastname,
        dni: command.dni,
        ruc: command.ruc,
        legal_name: command.legalName,
        address: command.address,
        phone_number: command.phoneNumber,
        city: command.city,
        agency_destination: command.agencyDestination,
      },
    )

    return toCustomer(response.data)
  }
}
