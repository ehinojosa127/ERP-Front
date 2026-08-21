import type {
  AssignRolePermissionsCommand,
  CreateRoleCommand,
  DeleteRoleCommand,
  UpdateRoleCommand,
} from '@/core/roles/entities/command/role.commands'
import type { GetRolesQuery } from '@/core/roles/entities/query/role.queries'
import type { Permission } from '@/core/roles/entities/view/permission.view'
import type { RoleOption } from '@/core/roles/entities/view/role-option.view'
import type { Role } from '@/core/roles/entities/view/role.view'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'

export interface GetRolesPort {
  execute(query: GetRolesQuery): Promise<PaginatedResult<Role>>
}

export interface GetRoleCatalogPort {
  execute(): Promise<RoleOption[]>
}

export interface GetRolePort {
  execute(roleId: number): Promise<Role>
}

export interface CreateRolePort {
  execute(command: CreateRoleCommand): Promise<Role>
}

export interface UpdateRolePort {
  execute(command: UpdateRoleCommand): Promise<Role>
}

export interface DeleteRolePort {
  execute(command: DeleteRoleCommand): Promise<void>
}

export interface AssignRolePermissionsPort {
  execute(command: AssignRolePermissionsCommand): Promise<void>
}

export interface GetPermissionsPort {
  execute(): Promise<PaginatedResult<Permission>>
}
