import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetSupplierQuery } from '@/core/suppliers/entities/query/supplier.queries'
import {
  toSupplier,
  type Supplier,
  type SupplierResponse,
} from '@/core/suppliers/entities/view/supplier.view'
import type { GetSupplierPort } from '@/core/suppliers/ports/suppliers.ports'

export class GetSupplierUseCase extends SingletonBase implements GetSupplierPort {
  async execute(query: GetSupplierQuery): Promise<Supplier> {
    const response = await httpAdapter.get<ApiEnvelope<SupplierResponse>>(
      API_ENDPOINTS.SUPPLIERS.BY_ID(query.id),
    )

    return toSupplier(response.data)
  }
}
