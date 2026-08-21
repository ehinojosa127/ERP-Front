import type { AuthUser } from '@/core/auth/entities/view/auth-user.view'
import { decodeJwtPayload, isExpired } from '@/utils/jwt.util'

/** Claims que `erp-api` firma dentro del access token (ver JwtTokenService). */
export interface AccessTokenClaims {
  exp: number
  jti: string
  sub: string
  user: {
    id: number
    username: string
    email: string
    role_id: number
    role_name: string | null
  }
  /** Bitmask hexadecimal de los ids de permiso. */
  permissions: string
}

export function decodeAccessToken(
  token: string | null | undefined,
): AccessTokenClaims | null {
  const claims = decodeJwtPayload<AccessTokenClaims>(token)

  return claims?.user ? claims : null
}

export function isAccessTokenExpired(claims: AccessTokenClaims): boolean {
  return isExpired(claims.exp)
}

/**
 * El access token es la única fuente del perfil en el cliente: nada de esto
 * se guarda aparte en localStorage.
 */
export function toAuthUserFromClaims(claims: AccessTokenClaims): AuthUser {
  return {
    id: claims.user.id,
    username: claims.user.username,
    email: claims.user.email,
    roleId: claims.user.role_id,
    roleName: claims.user.role_name,
    permissionsMask: claims.permissions ?? '',
    avatarUrl: null,
  }
}
