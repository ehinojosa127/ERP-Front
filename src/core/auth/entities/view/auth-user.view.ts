import {
  toSessionTokens,
  type SessionTokens,
  type SessionTokensResponse,
} from '@/core/shared/entities/session-tokens.entity'
import { resolveMediaUrl } from '@/core/shared/utils/api-base-url.util'

/**
 * `permissions` llega como bitmask hexadecimal, no como arreglo de ids.
 * La regla de codificación vive en `@/utils/permission.util`.
 */
export interface AuthUserResponse {
  id: number
  username: string
  email: string
  role_id: number
  role_name: string | null
  permissions: string
  avatar_url?: string | null
}

export interface AuthUser {
  id: number
  username: string
  email: string
  roleId: number
  roleName: string | null
  permissionsMask: string
  avatarUrl: string | null
}

export interface AuthSessionResponse extends SessionTokensResponse {
  user: AuthUserResponse
}

export interface AuthSession {
  tokens: SessionTokens
  user: AuthUser
}

export function toAuthUser(response: AuthUserResponse): AuthUser {
  return {
    id: response.id,
    username: response.username,
    email: response.email,
    roleId: response.role_id,
    roleName: response.role_name,
    permissionsMask: response.permissions ?? '',
    avatarUrl: resolveMediaUrl(response.avatar_url ?? null),
  }
}

export function toAuthSession(response: AuthSessionResponse): AuthSession {
  return {
    tokens: toSessionTokens(response),
    user: toAuthUser(response.user),
  }
}
