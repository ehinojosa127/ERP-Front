import type { PermissionResponse } from '@/core/roles/entities/view/permission.view'

export interface RoleResponse {
  id: number
  name: string
  description: string | null
  created_at: string | null
  updated_at: string | null
  permissions?: PermissionResponse[]
}

export interface Role {
  id: number
  name: string
  description: string
  permissionIds: number[]
  createdAt: string | null
  updatedAt: string | null
}

/**
 * `permissionIds` queda vacío cuando el backend no serializa la relación, así
 * que `GET /roles` debe incluirla para que la tabla y el modal de asignación
 * muestren los permisos ya concedidos.
 */
export function toRole(response: RoleResponse): Role {
  return {
    id: response.id,
    name: response.name,
    description: response.description ?? '',
    permissionIds: (response.permissions ?? []).map((permission) => permission.id),
    createdAt: response.created_at ?? null,
    updatedAt: response.updated_at ?? null,
  }
}
