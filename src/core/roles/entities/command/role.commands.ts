export interface CreateRoleCommand {
  name: string
  description: string
}

export interface UpdateRoleCommand {
  id: number
  name: string
  description: string
}

export interface DeleteRoleCommand {
  id: number
}

export interface AssignRolePermissionsCommand {
  roleId: number
  permissionIds: number[]
}
