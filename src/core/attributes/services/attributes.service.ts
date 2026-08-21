import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateAttributeCommand,
  DeleteAttributeCommand,
  UpdateAttributeCommand,
} from '@/core/attributes/entities/command/attribute.commands'
import type {
  GetAttributesQuery,
  GetAttributeQuery,
} from '@/core/attributes/entities/query/attribute.queries'
import type { InventoryAttribute } from '@/core/attributes/entities/view/attribute.view'
import type {
  CreateAttributePort,
  DeleteAttributePort,
  GetAttributesPort,
  GetAttributePort,
  UpdateAttributePort,
} from '@/core/attributes/ports/attributes.ports'
import { CreateAttributeUseCase } from '@/core/attributes/use-cases/create-attribute.use-case'
import { DeleteAttributeUseCase } from '@/core/attributes/use-cases/delete-attribute.use-case'
import { GetAttributesUseCase } from '@/core/attributes/use-cases/get-attributes.use-case'
import { GetAttributeUseCase } from '@/core/attributes/use-cases/get-attribute.use-case'
import { UpdateAttributeUseCase } from '@/core/attributes/use-cases/update-attribute.use-case'

export class AttributesService extends SingletonBase {
  private readonly getAttributesUseCase: GetAttributesPort =
    GetAttributesUseCase.getInstance()

  private readonly getAttributeUseCase: GetAttributePort =
    GetAttributeUseCase.getInstance()

  private readonly createAttributeUseCase: CreateAttributePort =
    CreateAttributeUseCase.getInstance()

  private readonly updateAttributeUseCase: UpdateAttributePort =
    UpdateAttributeUseCase.getInstance()

  private readonly deleteAttributeUseCase: DeleteAttributePort =
    DeleteAttributeUseCase.getInstance()

  getAttributes(
    query: GetAttributesQuery,
  ): Promise<PaginatedResult<InventoryAttribute>> {
    return this.getAttributesUseCase.execute(query)
  }

  getAttribute(query: GetAttributeQuery): Promise<InventoryAttribute> {
    return this.getAttributeUseCase.execute(query)
  }

  createAttribute(command: CreateAttributeCommand): Promise<InventoryAttribute> {
    return this.createAttributeUseCase.execute(command)
  }

  updateAttribute(command: UpdateAttributeCommand): Promise<InventoryAttribute> {
    return this.updateAttributeUseCase.execute(command)
  }

  deleteAttribute(command: DeleteAttributeCommand): Promise<void> {
    return this.deleteAttributeUseCase.execute(command)
  }
}
