/**
 * Prueba standalone del bitmask de permisos (sin alias Vite).
 * Ejecutar: npx tsx src/utils/permission.bitmask.test.ts
 *
 * Debe coincidir con App\Support\Auth\PermissionBitmask.
 */
type PermissionMask = bigint

const HEX_PREFIX = '0x'
const HEX_PATTERN = /^[0-9a-f]+$/i
const ONE_BIT = 1n
const NO_BITS = 0n
const EMPTY = 0n

function toPermissionMask(mask: string | null | undefined): PermissionMask {
  const hex = mask?.trim() ?? ''
  if (hex === '' || !HEX_PATTERN.test(hex)) return EMPTY
  try {
    return BigInt(`${HEX_PREFIX}${hex}`)
  } catch {
    return EMPTY
  }
}

function toPermissionIds(mask: PermissionMask): number[] {
  const permissionIds: number[] = []
  let remaining = mask
  let permissionId = 0
  while (remaining > NO_BITS) {
    if ((remaining & ONE_BIT) === ONE_BIT) permissionIds.push(permissionId)
    remaining >>= ONE_BIT
    permissionId += 1
  }
  return permissionIds
}

function hasPermission(mask: PermissionMask, permissionId: number): boolean {
  if (permissionId < 0) return false
  return ((mask >> BigInt(permissionId)) & ONE_BIT) === ONE_BIT
}

function hasSomePermissions(
  mask: PermissionMask,
  permissionIds: readonly number[],
): boolean {
  return permissionIds.some((id) => hasPermission(mask, id))
}

function hasAllPermissions(
  mask: PermissionMask,
  permissionIds: readonly number[],
): boolean {
  return permissionIds.every((id) => hasPermission(mask, id))
}

/** Réplica del encode PHP. */
function encodePermissionIds(permissionIds: readonly number[]): string {
  if (permissionIds.length === 0) return '0'
  const bytes: number[] = []
  let highest = 0
  for (const id of permissionIds) {
    if (id < 0) continue
    const byteIndex = Math.floor(id / 8)
    const bitIndex = id % 8
    bytes[byteIndex] = (bytes[byteIndex] ?? 0) | (1 << bitIndex)
    highest = Math.max(highest, byteIndex)
  }
  let hex = ''
  for (let i = highest; i >= 0; i -= 1) {
    hex += (bytes[i] ?? 0).toString(16).padStart(2, '0')
  }
  return hex.replace(/^0+/, '') || '0'
}

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

function sameIds(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false
  const sa = [...a].sort((x, y) => x - y)
  const sb = [...b].sort((x, y) => x - y)
  return sa.every((value, index) => value === sb[index])
}

function runCase(label: string, ids: readonly number[]): void {
  const mask = encodePermissionIds(ids)
  const decoded = toPermissionIds(toPermissionMask(mask))
  assert(sameIds(decoded, ids), `${label}: round-trip failed ${mask} → ${decoded}`)
  for (const id of ids) {
    assert(
      hasPermission(toPermissionMask(mask), id),
      `${label}: hasPermission(${id}) debería ser true`,
    )
  }
  if (ids.length > 0) {
    assert(hasSomePermissions(toPermissionMask(mask), ids), `${label}: hasSome falló`)
    assert(hasAllPermissions(toPermissionMask(mask), ids), `${label}: hasAll falló`)
  }
}

runCase('sin permisos', [])
runCase('único permiso', [1])
runCase('consecutivos bajos', [1, 2, 3, 4])
runCase('no consecutivos', [1, 5, 10, 47])
runCase('solo roles/pedidos legacy', [5, 6, 7, 12])
runCase(
  'todos 1..47',
  Array.from({ length: 47 }, (_, i) => i + 1),
)

assert(!hasPermission(toPermissionMask('0'), 1), 'máscara vacía no debe conceder permiso 1')
assert(encodePermissionIds([1, 3, 5]) === '2a', 'ejemplo backend [1,3,5] → 2a')
assert(
  sameIds(toPermissionIds(toPermissionMask('2a')), [1, 3, 5]),
  'decode 2a → [1,3,5]',
)
assert(
  encodePermissionIds([1, 5, 10, 47]) === '800000000422',
  'sparse high debe coincidir con PHP',
)

console.log('permission.bitmask.test.ts: todos los casos pasaron')
