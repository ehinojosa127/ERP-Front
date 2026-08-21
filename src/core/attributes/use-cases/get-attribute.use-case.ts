import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetAttributeQuery } from '@/core/attributes/entities/query/attribute.queries'
import {
  toAttribute,
  type AttributeResponse,
  type InventoryAttribute,
} from '@/core/attributes/entities/view/attribute.view'
import type { GetAttributePort } from '@/core/attributes/ports/attributes.ports'

export class GetAttributeUseCase
  extends SingletonBase
  implements GetAttributePort
{
  async execute(query: GetAttributeQuery): Promise<InventoryAttribute> {
    const response = await httpAdapter.get<ApiEnvelope<AttributeResponse>>(
      API_ENDPOINTS.ATTRIBUTES.BY_ID(query.id),
    )

    return toAttribute(response.data)
  }
}
