/**
 * Lectura del payload de un JWT.
 *
 * Decodificar no es validar: la firma, la expiración y la autorización real
 * las comprueba siempre el backend. Aquí solo se leen los claims para que la
 * interfaz sepa qué mostrar sin pedir el perfil por HTTP.
 */

const PAYLOAD_SEGMENT_INDEX = 1
const JWT_SEGMENTS = 3
const BASE64_BLOCK_SIZE = 4
const MILLISECONDS_PER_SECOND = 1000

function base64UrlDecode(segment: string): string {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/')
  const paddingLength = (BASE64_BLOCK_SIZE - (normalized.length % BASE64_BLOCK_SIZE)) % BASE64_BLOCK_SIZE
  const binary = atob(normalized.padEnd(normalized.length + paddingLength, '='))
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))

  return new TextDecoder().decode(bytes)
}

export function decodeJwtPayload<TClaims>(token: string | null | undefined): TClaims | null {
  if (!token) {
    return null
  }

  const segments = token.split('.')

  if (segments.length !== JWT_SEGMENTS) {
    return null
  }

  try {
    return JSON.parse(base64UrlDecode(segments[PAYLOAD_SEGMENT_INDEX])) as TClaims
  } catch {
    return null
  }
}

/** `exp` viaja en segundos, como manda el estándar. */
export function isExpired(expirationSeconds: number | undefined): boolean {
  if (expirationSeconds === undefined) {
    return true
  }

  return expirationSeconds * MILLISECONDS_PER_SECOND <= Date.now()
}
