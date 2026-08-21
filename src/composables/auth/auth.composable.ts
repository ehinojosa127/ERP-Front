import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth/auth.store'

export function auth() {
  const store = useAuthStore()
  const {
    user,
    status,
    error,
    isAuthenticated,
    isAuthenticating,
    permissionsMask,
    permissionIds,
    avatarUrl,
  } = storeToRefs(store)

  return {
    user,
    avatarUrl,
    status,
    error,
    isAuthenticated,
    isAuthenticating,
    permissionsMask,
    permissionIds,
    login: store.login,
    logout: store.logout,
    restoreSession: store.restoreSession,
    clearSession: store.clearSession,
    setAvatarUrl: store.setAvatarUrl,
  }
}
