import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateSupplierCommand } from '@/core/suppliers/entities/command/supplier.commands'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'
import type { UpdateSupplierPort } from '@/core/suppliers/ports/suppliers.ports'

export class UpdateSupplierUseCase
  extends SingletonBase
  implements UpdateSupplierPort
{
  async execute(command: UpdateSupplierCommand): Promise<Supplier> {
    const response = await httpAdapter.put<ApiEnvelope<SupplierResponse>>(
      API_ENDPOINTS.SUPPLIERS.BY_ID(command.id),
      {
        name: command.name,
        lastname: command.lastname,
        company_name: command.companyName,
        ruc: command.ruc,
        dni: command.dni,
        phone_number: command.phoneNumber,
        city: command.city,
      },
    )

    return toSupplier(response.data)
  }
}
