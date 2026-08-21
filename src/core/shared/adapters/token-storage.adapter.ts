import { STORAGE_KEYS } from '@/core/shared/constants/storage-keys.constant'

/** Se notifica con el access token vigente, o `null` si la sesión se limpió. */
export type TokenListener = (accessToken: string | null) => void

export type Unsubscribe = () => void

/**
 * Punto único de lectura/escritura de los tokens. El interceptor HTTP y el
 * store de autenticación pasan siempre por aquí, de modo que "limpiar sesión"
 * es una sola operación.
 *
 * Además avisa a quien se suscriba cada vez que los tokens cambian: como el
 * perfil del usuario se deriva del access token, el store necesita enterarse
 * cuando el interceptor lo renueva por su cuenta.
 */
class TokenStorageAdapter {
  private readonly listeners = new Set<TokenListener>()

  getAccessToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
  }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
    this.notify(accessToken)
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    this.notify(null)
  }

  hasSession(): boolean {
    return this.getAccessToken() !== null && this.getRefreshToken() !== null
  }

  subscribe(listener: TokenListener): Unsubscribe {
    this.listeners.add(listener)

    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(accessToken: string | null): void {
    this.listeners.forEach((listener) => listener(accessToken))
  }
}

export const tokenStorage = new TokenStorageAdapter()
