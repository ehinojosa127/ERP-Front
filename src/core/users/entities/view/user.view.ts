/** Rol embebido cuando el backend hace eager loading de la relación. */
export interface UserRoleResponse {
  id: number
  name: string
}

export interface UserResponse {
  id: number
  username: string
  email: string
  role_id: number
  created_at: string | null
  updated_at: string | null
  role?: UserRoleResponse
}

export interface User {
  id: number
  username: string
  email: string
  roleId: number
  roleName: string | null
  createdAt: string | null
  updatedAt: string | null
}

/**
 * `roleName` queda en `null` cuando el backend no incluye la relación; el store
 * de usuarios lo resuelve contra el catálogo de roles.
 */
export function toUser(response: UserResponse): User {
  return {
    id: response.id,
    username: response.username,
    email: response.email,
    roleId: response.role_id,
    roleName: response.role?.name ?? null,
    createdAt: response.created_at ?? null,
    updatedAt: response.updated_at ?? null,
  }
}
