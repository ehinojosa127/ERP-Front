import type { DeleteCustomerCommand } from '@/core/customers/entities/command/customer.commands'
import type { DeleteCustomerPort } from '@/core/customers/ports/customers.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'

export class DeleteCustomerUseCase
  extends SingletonBase
  implements DeleteCustomerPort
{
  async execute(command: DeleteCustomerCommand): Promise<void> {
    await httpAdapter.delete<unknown>(API_ENDPOINTS.CUSTOMERS.BY_ID(command.id))
  }
}
