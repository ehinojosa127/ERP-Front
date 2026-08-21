import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { DeleteAttributeCommand } from '@/core/attributes/entities/command/attribute.commands'
import type { DeleteAttributePort } from '@/core/attributes/ports/attributes.ports'

export class DeleteAttributeUseCase
  extends SingletonBase
  implements DeleteAttributePort
{
  async execute(command: DeleteAttributeCommand): Promise<void> {
    await httpAdapter.delete(API_ENDPOINTS.ATTRIBUTES.BY_ID(command.id))
  }
}
