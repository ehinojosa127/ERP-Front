import { SingletonBase } from '@/core/shared/base/singleton.base'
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
import type {
  CreateSupplierPort,
  DeleteSupplierPort,
  GetSupplierPort,
  GetSuppliersPort,
  UpdateSupplierPort,
} from '@/core/suppliers/ports/suppliers.ports'
import { CreateSupplierUseCase } from '@/core/suppliers/use-cases/create-supplier.use-case'
import { DeleteSupplierUseCase } from '@/core/suppliers/use-cases/delete-supplier.use-case'
import { GetSupplierUseCase } from '@/core/suppliers/use-cases/get-supplier.use-case'
import { GetSuppliersUseCase } from '@/core/suppliers/use-cases/get-suppliers.use-case'
import { UpdateSupplierUseCase } from '@/core/suppliers/use-cases/update-supplier.use-case'

export class SuppliersService extends SingletonBase {
  private readonly getSuppliersUseCase: GetSuppliersPort =
    GetSuppliersUseCase.getInstance()

  private readonly getSupplierUseCase: GetSupplierPort =
    GetSupplierUseCase.getInstance()

  private readonly createSupplierUseCase: CreateSupplierPort =
    CreateSupplierUseCase.getInstance()

  private readonly updateSupplierUseCase: UpdateSupplierPort =
    UpdateSupplierUseCase.getInstance()

  private readonly deleteSupplierUseCase: DeleteSupplierPort =
    DeleteSupplierUseCase.getInstance()

  getSuppliers(query: GetSuppliersQuery): Promise<PaginatedResult<Supplier>> {
    return this.getSuppliersUseCase.execute(query)
  }

  getSupplier(query: GetSupplierQuery): Promise<Supplier> {
    return this.getSupplierUseCase.execute(query)
  }

  createSupplier(command: CreateSupplierCommand): Promise<Supplier> {
    return this.createSupplierUseCase.execute(command)
  }

  updateSupplier(command: UpdateSupplierCommand): Promise<Supplier> {
    return this.updateSupplierUseCase.execute(command)
  }

  deleteSupplier(command: DeleteSupplierCommand): Promise<void> {
    return this.deleteSupplierUseCase.execute(command)
  }
}
