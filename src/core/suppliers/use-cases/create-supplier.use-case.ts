import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateSupplierCommand } from '@/core/suppliers/entities/command/supplier.commands'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'
import type { CreateSupplierPort } from '@/core/suppliers/ports/suppliers.ports'

export class CreateSupplierUseCase
  extends SingletonBase
  implements CreateSupplierPort
{
  async execute(command: CreateSupplierCommand): Promise<Supplier> {
    const response = await httpAdapter.post<ApiEnvelope<SupplierResponse>>(
      API_ENDPOINTS.SUPPLIERS.BASE,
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
