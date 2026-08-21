import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateSupplierCommand,
  DeleteSupplierCommand,
  UpdateSupplierCommand,
} from '@/core/suppliers/entities/command/supplier.commands'
import type {
  GetSupplierQuery,
  GetSuppliersQuery,
} from '@/core/suppliers/entities/query/supplier.queries'
import type { Supplier } from '@/core/suppliers/entities/view/supplier.view'

export interface GetSuppliersPort {
  execute(query: GetSuppliersQuery): Promise<PaginatedResult<Supplier>>
}

export interface GetSupplierPort {
  execute(query: GetSupplierQuery): Promise<Supplier>
}

export interface CreateSupplierPort {
  execute(command: CreateSupplierCommand): Promise<Supplier>
}

export interface UpdateSupplierPort {
  execute(command: UpdateSupplierCommand): Promise<Supplier>
}

export interface DeleteSupplierPort {
  execute(command: DeleteSupplierCommand): Promise<void>
}
