import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { UpdateAttributeCommand } from '@/core/attributes/entities/command/attribute.commands'
import {
  toAttribute,
  type AttributeResponse,
  type InventoryAttribute,
} from '@/core/attributes/entities/view/attribute.view'
import type { UpdateAttributePort } from '@/core/attributes/ports/attributes.ports'

export class UpdateAttributeUseCase
  extends SingletonBase
  implements UpdateAttributePort
{
  async execute(command: UpdateAttributeCommand): Promise<InventoryAttribute> {
    const response = await httpAdapter.put<ApiEnvelope<AttributeResponse>>(
      API_ENDPOINTS.ATTRIBUTES.BY_ID(command.id),
      { name: command.name },
    )

    return toAttribute(response.data)
  }
}
