import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth/auth.store'

/**
 * Autorización para componentes. Son las mismas funciones de
 * `@/utils/permission.util` ya aplicadas al bitmask del usuario actual, así
 * que ningún componente necesita conocer el token ni la representación de bits.
 */
export function permissions() {
  const store = useAuthStore()
  const { permissionsMask, permissionIds } = storeToRefs(store)

  return {
    permissionsMask,
    permissionIds,
    hasPermissions: store.can,
    hasPermission: store.canOne,
    hasSomePermissions: store.canSome,
    hasAllPermissions: store.canAll,
  }
}
