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
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'

export interface GetCustomersPort {
  execute(query: GetCustomersQuery): Promise<PaginatedResult<Customer>>
}

export interface GetCustomerPort {
  execute(query: GetCustomerQuery): Promise<Customer>
}

export interface CreateCustomerPort {
  execute(command: CreateCustomerCommand): Promise<Customer>
}

export interface UpdateCustomerPort {
  execute(command: UpdateCustomerCommand): Promise<Customer>
}

export interface DeleteCustomerPort {
  execute(command: DeleteCustomerCommand): Promise<void>
}
