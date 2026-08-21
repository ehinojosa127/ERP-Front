import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteSupplierCommand } from '@/core/suppliers/entities/command/supplier.commands'
import type { DeleteSupplierPort } from '@/core/suppliers/ports/suppliers.ports'

export class DeleteSupplierUseCase
  extends SingletonBase
  implements DeleteSupplierPort
{
  async execute(command: DeleteSupplierCommand): Promise<void> {
    await httpAdapter.delete<unknown>(API_ENDPOINTS.SUPPLIERS.BY_ID(command.id))
  }
}
