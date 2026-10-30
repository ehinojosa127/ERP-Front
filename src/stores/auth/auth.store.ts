import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  LoginCommand,
  RegisterUserCommand,
} from '@/core/auth/entities/command/auth.commands'
import {
  decodeAccessToken,
  toAuthUserFromClaims,
} from '@/core/auth/entities/view/access-token.view'
import type { AuthUser } from '@/core/auth/entities/view/auth-user.view'
import { AuthService } from '@/core/auth/services/auth.service'
import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'
import { resolveMediaUrl } from '@/core/shared/utils/api-base-url.util'
import { ApiError } from '@/core/shared/entities/api-error.entity'
import {
  AUTH_STATUS,
  type AuthStatus,
} from '@/core/shared/enums/auth-status.enum'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  hasAllPermissions,
  hasPermission,
  hasPermissions,
  hasSomePermissions,
  toPermissionIds,
  toPermissionMask,
  type PermissionMask,
  type PermissionRequirement,
} from '@/utils/permission.util'

/**
 * Estado de autenticación derivado del access token.
 *
 * El perfil y los permisos no se guardan por separado: son `computed` sobre el
 * token. `avatarUrl` sí se cachea en memoria (no en localStorage): no viaja en
 * el JWT y se rehidrata con /auth/me o al subir la imagen.
 */
export const useAuthStore = defineStore('auth', () => {
  const authService = AuthService.getInstance()

  const accessToken = ref<string | null>(tokenStorage.getAccessToken())
  const avatarUrl = ref<string | null>(null)
  const status = ref<AuthStatus>(AUTH_STATUS.UNKNOWN)
  const error = ref<ApiError | null>(null)

  tokenStorage.subscribe((token) => {
    accessToken.value = token
  })

  const user = computed<AuthUser | null>(() => {
    const claims = decodeAccessToken(accessToken.value)

    if (!claims) {
      return null
    }

    return {
      ...toAuthUserFromClaims(claims),
      avatarUrl: avatarUrl.value,
    }
  })

  const permissionsMask = computed<PermissionMask>(() =>
    toPermissionMask(user.value?.permissionsMask),
  )

  const permissionIds = computed<number[]>(() =>
    toPermissionIds(permissionsMask.value),
  )

  const isAuthenticated = computed(
    () => status.value === AUTH_STATUS.AUTHENTICATED && user.value !== null,
  )

  const isAuthenticating = computed(
    () => status.value === AUTH_STATUS.AUTHENTICATING,
  )

  function can(requirement: PermissionRequirement): boolean {
    return hasPermissions(permissionsMask.value, requirement)
  }

  function canOne(permissionId: number): boolean {
    return hasPermission(permissionsMask.value, permissionId)
  }

  function canSome(required: readonly number[]): boolean {
    return hasSomePermissions(permissionsMask.value, required)
  }

  function canAll(required: readonly number[]): boolean {
    return hasAllPermissions(permissionsMask.value, required)
  }

  function setAvatarUrl(url: string | null): void {
    // Absolutiza `/storage/...` en Capacitor; en web relativo no cambia.
    avatarUrl.value = resolveMediaUrl(url)
  }

  function clearSession(): void {
    tokenStorage.clear()
    avatarUrl.value = null
    status.value = AUTH_STATUS.UNAUTHENTICATED
  }

  async function login(command: LoginCommand): Promise<void> {
    status.value = AUTH_STATUS.AUTHENTICATING
    error.value = null

    try {
      const session = await authService.login(command)

      tokenStorage.setTokens(
        session.tokens.accessToken,
        session.tokens.refreshToken,
      )
      avatarUrl.value = session.user.avatarUrl
      status.value = AUTH_STATUS.AUTHENTICATED
    } catch (caught) {
      error.value = normalizeError(caught)
      clearSession()
      throw error.value
    }
  }

  async function logout(): Promise<void> {
    try {
      await authService.logout({ refreshToken: tokenStorage.getRefreshToken() })
    } catch {
      // El cierre de sesión local debe ocurrir aunque el backend falle.
    } finally {
      clearSession()
    }
  }

  async function restoreSession(): Promise<void> {
    if (!tokenStorage.hasSession()) {
      clearSession()

      return
    }

    status.value = AUTH_STATUS.AUTHENTICATING

    try {
      const profile = await authService.getCurrentUser()
      avatarUrl.value = profile.avatarUrl

      status.value = user.value
        ? AUTH_STATUS.AUTHENTICATED
        : AUTH_STATUS.UNAUTHENTICATED
    } catch {
      clearSession()
    }
  }

  function registerUser(command: RegisterUserCommand): Promise<unknown> {
    return authService.register(command)
  }

  return {
    status,
    user,
    avatarUrl,
    error,
    isAuthenticated,
    isAuthenticating,
    permissionsMask,
    permissionIds,
    can,
    canOne,
    canSome,
    canAll,
    setAvatarUrl,
    login,
    logout,
    restoreSession,
    clearSession,
    registerUser,
  }
})
