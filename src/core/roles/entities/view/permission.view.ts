export interface PermissionResponse {
  id: number
  name: string
  label?: string | null
  group?: string | null
  group_label?: string | null
  created_at: string | null
  updated_at: string | null
}

export interface Permission {
  id: number
  name: string
  label: string
  group: string
  groupLabel: string
  createdAt: string | null
  updatedAt: string | null
}

export function toPermission(response: PermissionResponse): Permission {
  return {
    id: response.id,
    name: response.name,
    label: response.label ?? response.name,
    group: response.group ?? 'general',
    groupLabel: response.group_label ?? response.group ?? 'General',
    createdAt: response.created_at ?? null,
    updatedAt: response.updated_at ?? null,
  }
}
