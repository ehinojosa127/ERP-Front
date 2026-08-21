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
import type {
  AssignRolePermissionsPort,
  CreateRolePort,
  DeleteRolePort,
  GetPermissionsPort,
  GetRoleCatalogPort,
  GetRolePort,
  GetRolesPort,
  UpdateRolePort,
} from '@/core/roles/ports/roles.ports'
import { AssignRolePermissionsUseCase } from '@/core/roles/use-cases/assign-role-permissions.use-case'
import { CreateRoleUseCase } from '@/core/roles/use-cases/create-role.use-case'
import { DeleteRoleUseCase } from '@/core/roles/use-cases/delete-role.use-case'
import { GetPermissionsUseCase } from '@/core/roles/use-cases/get-permissions.use-case'
import { GetRoleCatalogUseCase } from '@/core/roles/use-cases/get-role-catalog.use-case'
import { GetRoleUseCase } from '@/core/roles/use-cases/get-role.use-case'
import { GetRolesUseCase } from '@/core/roles/use-cases/get-roles.use-case'
import { UpdateRoleUseCase } from '@/core/roles/use-cases/update-role.use-case'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'

/** Los permisos son un catálogo de solo lectura del módulo de roles. */
export class RolesService extends SingletonBase {
  private readonly getRolesUseCase: GetRolesPort = GetRolesUseCase.getInstance()
  private readonly getRoleUseCase: GetRolePort = GetRoleUseCase.getInstance()
  private readonly createRoleUseCase: CreateRolePort =
    CreateRoleUseCase.getInstance()

  private readonly updateRoleUseCase: UpdateRolePort =
    UpdateRoleUseCase.getInstance()

  private readonly deleteRoleUseCase: DeleteRolePort =
    DeleteRoleUseCase.getInstance()

  private readonly assignRolePermissionsUseCase: AssignRolePermissionsPort =
    AssignRolePermissionsUseCase.getInstance()

  private readonly getPermissionsUseCase: GetPermissionsPort =
    GetPermissionsUseCase.getInstance()

  private readonly getRoleCatalogUseCase: GetRoleCatalogPort =
    GetRoleCatalogUseCase.getInstance()

  getRoles(query: GetRolesQuery): Promise<PaginatedResult<Role>> {
    return this.getRolesUseCase.execute(query)
  }

  getRoleCatalog(): Promise<RoleOption[]> {
    return this.getRoleCatalogUseCase.execute()
  }

  getRole(roleId: number): Promise<Role> {
    return this.getRoleUseCase.execute(roleId)
  }

  createRole(command: CreateRoleCommand): Promise<Role> {
    return this.createRoleUseCase.execute(command)
  }

  updateRole(command: UpdateRoleCommand): Promise<Role> {
    return this.updateRoleUseCase.execute(command)
  }

  deleteRole(command: DeleteRoleCommand): Promise<void> {
    return this.deleteRoleUseCase.execute(command)
  }

  assignPermissions(command: AssignRolePermissionsCommand): Promise<void> {
    return this.assignRolePermissionsUseCase.execute(command)
  }

  getPermissions(): Promise<PaginatedResult<Permission>> {
    return this.getPermissionsUseCase.execute()
  }
}
