import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { CreateAttributeCommand } from '@/core/attributes/entities/command/attribute.commands'
import {
  toAttribute,
  type AttributeResponse,
  type InventoryAttribute,
} from '@/core/attributes/entities/view/attribute.view'
import type { CreateAttributePort } from '@/core/attributes/ports/attributes.ports'

export class CreateAttributeUseCase
  extends SingletonBase
  implements CreateAttributePort
{
  async execute(command: CreateAttributeCommand): Promise<InventoryAttribute> {
    const response = await httpAdapter.post<ApiEnvelope<AttributeResponse>>(
      API_ENDPOINTS.ATTRIBUTES.BASE,
      { name: command.name },
    )

    return toAttribute(response.data)
  }
}
