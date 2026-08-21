import type {
  CreateCustomerCommand,
  DeleteCustomerCommand,
  UpdateCustomerCommand,
} from '@/core/customers/entities/command/customer.commands'
import type {
  GetCustomerQuery,
  GetCustomersQuery,
} from '@/core/customers/entities/query/customer.queries'
import type { Customer } from '@/core/customers/entities/view/customer.view'
import type {
  CreateCustomerPort,
  DeleteCustomerPort,
  GetCustomerPort,
  GetCustomersPort,
  UpdateCustomerPort,
} from '@/core/customers/ports/customers.ports'
import { CreateCustomerUseCase } from '@/core/customers/use-cases/create-customer.use-case'
import { DeleteCustomerUseCase } from '@/core/customers/use-cases/delete-customer.use-case'
import { GetCustomerUseCase } from '@/core/customers/use-cases/get-customer.use-case'
import { GetCustomersUseCase } from '@/core/customers/use-cases/get-customers.use-case'
import { UpdateCustomerUseCase } from '@/core/customers/use-cases/update-customer.use-case'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'

export class CustomersService extends SingletonBase {
  private readonly getCustomersUseCase: GetCustomersPort =
    GetCustomersUseCase.getInstance()

  private readonly getCustomerUseCase: GetCustomerPort =
    GetCustomerUseCase.getInstance()

  private readonly createCustomerUseCase: CreateCustomerPort =
    CreateCustomerUseCase.getInstance()

  private readonly updateCustomerUseCase: UpdateCustomerPort =
    UpdateCustomerUseCase.getInstance()

  private readonly deleteCustomerUseCase: DeleteCustomerPort =
    DeleteCustomerUseCase.getInstance()

  getCustomers(query: GetCustomersQuery): Promise<PaginatedResult<Customer>> {
    return this.getCustomersUseCase.execute(query)
  }

  getCustomer(query: GetCustomerQuery): Promise<Customer> {
    return this.getCustomerUseCase.execute(query)
  }

  createCustomer(command: CreateCustomerCommand): Promise<Customer> {
    return this.createCustomerUseCase.execute(command)
  }

  updateCustomer(command: UpdateCustomerCommand): Promise<Customer> {
    return this.updateCustomerUseCase.execute(command)
  }

  deleteCustomer(command: DeleteCustomerCommand): Promise<void> {
    return this.deleteCustomerUseCase.execute(command)
  }
}
