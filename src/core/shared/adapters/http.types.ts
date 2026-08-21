export type HttpQueryValue = string | number | boolean | undefined | null

export interface HttpRequestConfig {
  params?: Record<string, HttpQueryValue>
  headers?: Record<string, string>
  signal?: AbortSignal
}

export interface HttpAdapterConfig {
  baseURL: string
  timeout?: number
}

/** Se invoca cuando el refresh token también falló y hay que cerrar sesión. */
export type SessionExpiredHandler = () => void | Promise<void>
