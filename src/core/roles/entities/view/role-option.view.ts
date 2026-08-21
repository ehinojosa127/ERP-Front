/** Rol reducido a lo que necesita un selector. Viene de `/roles/catalog`. */
export interface RoleOptionResponse {
  id: number
  name: string
}

export interface RoleOption {
  id: number
  name: string
}

export function toRoleOption(response: RoleOptionResponse): RoleOption {
  return {
    id: response.id,
    name: response.name,
  }
}
