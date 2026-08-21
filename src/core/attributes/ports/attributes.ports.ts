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

export interface GetAttributesPort {
  execute(query: GetAttributesQuery): Promise<PaginatedResult<InventoryAttribute>>
}

export interface GetAttributePort {
  execute(query: GetAttributeQuery): Promise<InventoryAttribute>
}

export interface CreateAttributePort {
  execute(command: CreateAttributeCommand): Promise<InventoryAttribute>
}

export interface UpdateAttributePort {
  execute(command: UpdateAttributeCommand): Promise<InventoryAttribute>
}

export interface DeleteAttributePort {
  execute(command: DeleteAttributeCommand): Promise<void>
}
