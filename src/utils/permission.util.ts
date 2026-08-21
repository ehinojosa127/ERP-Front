import {
  PERMISSION_MODE,
  type PermissionMode,
} from '@/core/shared/enums/permission-mode.enum'

/**
 * Autorización del frontend a partir del bitmask que viaja en el access token.
 *
 * Regla de codificación (idéntica a `App\Support\Auth\PermissionBitmask` en el
 * backend): el bit en la posición N está encendido cuando el usuario posee el
 * permiso con id N. El mask llega como cadena hexadecimal y se maneja con
 * `bigint` para que ids por encima de 53 no pierdan precisión.
 *
 * El bitmask no protege nada: solo evita pedir los permisos por HTTP. La
 * autorización real la sigue aplicando el backend en cada petición.
 */

export type PermissionMask = bigint

/** Permisos requeridos por una ruta, un elemento o una acción. */
export interface PermissionRequirement {
  permissions: readonly number[]
  /** Por defecto se exigen todos. */
  mode?: PermissionMode
}

export const EMPTY_PERMISSION_MASK: PermissionMask = 0n

/** Requisito neutro: lo cumple cualquier usuario autenticado. */
export const NO_PERMISSION_REQUIRED: PermissionRequirement = { permissions: [] }

const HEX_PREFIX = '0x'
const HEX_PATTERN = /^[0-9a-f]+$/i
const ONE_BIT = 1n
const NO_BITS = 0n

export function toPermissionMask(mask: string | null | undefined): PermissionMask {
  const hex = mask?.trim() ?? ''

  if (hex === '' || !HEX_PATTERN.test(hex)) {
    return EMPTY_PERMISSION_MASK
  }

  try {
    return BigInt(`${HEX_PREFIX}${hex}`)
  } catch {
    return EMPTY_PERMISSION_MASK
  }
}

/** Expande el bitmask a la lista de ids; útil para mostrarlos, no para decidir. */
export function toPermissionIds(mask: PermissionMask): number[] {
  const permissionIds: number[] = []
  let remaining = mask
  let permissionId = 0

  while (remaining > NO_BITS) {
    if ((remaining & ONE_BIT) === ONE_BIT) {
      permissionIds.push(permissionId)
    }

    remaining >>= ONE_BIT
    permissionId += 1
  }

  return permissionIds
}

export function hasPermission(mask: PermissionMask, permissionId: number): boolean {
  if (permissionId < 0) {
    return false
  }

  return ((mask >> BigInt(permissionId)) & ONE_BIT) === ONE_BIT
}

/** Verdadero si el usuario posee al menos uno de los permisos indicados. */
export function hasSomePermissions(
  mask: PermissionMask,
  permissionIds: readonly number[],
): boolean {
  return permissionIds.some((permissionId) => hasPermission(mask, permissionId))
}

/** Verdadero solo si el usuario posee todos los permisos indicados. */
export function hasAllPermissions(
  mask: PermissionMask,
  permissionIds: readonly number[],
): boolean {
  return permissionIds.every((permissionId) => hasPermission(mask, permissionId))
}

/**
 * Comprobación general: delega en `hasSomePermissions` o `hasAllPermissions`
 * según el modo. Una lista vacía significa "sin restricción" y siempre pasa.
 */
export function hasPermissions(
  mask: PermissionMask,
  requirement: PermissionRequirement,
): boolean {
  const { permissions, mode = PERMISSION_MODE.AND } = requirement

  if (permissions.length === 0) {
    return true
  }

  return mode === PERMISSION_MODE.OR
    ? hasSomePermissions(mask, permissions)
    : hasAllPermissions(mask, permissions)
}
