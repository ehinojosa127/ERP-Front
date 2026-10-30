import axios, {
  isAxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios'
import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'
import type {
  HttpAdapterConfig,
  HttpRequestConfig,
  SessionExpiredHandler,
} from '@/core/shared/adapters/http.types'
import {
  API_ENDPOINTS,
  REFRESH_EXEMPT_ENDPOINTS,
} from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { SessionTokensResponse } from '@/core/shared/entities/session-tokens.entity'
import { HTTP_STATUS } from '@/core/shared/enums/http-status.enum'
import { resolveApiBaseUrl } from '@/core/shared/utils/api-base-url.util'
import {
  authenticationError,
  normalizeError,
} from '@/utils/error-normalizer.util'

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  __isRetryAttempt?: boolean
}

const DEFAULT_TIMEOUT_MS = 30_000

/**
 * Única puerta de salida HTTP de la aplicación.
 *
 * Responsabilidades: baseURL, headers, Authorization, normalización de errores
 * y renovación del access token. Cuando varias peticiones fallan a la vez por
 * token expirado solo se dispara UN refresh: las demás esperan esa misma
 * promesa y luego se reintentan.
 */
export class HttpAdapter {
  private readonly client: AxiosInstance
  /** Cliente sin interceptores: evita que un refresh fallido se refresque a sí mismo. */
  private readonly refreshClient: AxiosInstance
  private refreshInFlight: Promise<string> | null = null
  private sessionExpiredHandler: SessionExpiredHandler | null = null

  constructor(config: HttpAdapterConfig) {
    const axiosConfig: AxiosRequestConfig = {
      baseURL: config.baseURL,
      timeout: config.timeout ?? DEFAULT_TIMEOUT_MS,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    }

    this.client = axios.create(axiosConfig)
    this.refreshClient = axios.create(axiosConfig)

    this.registerRequestInterceptor()
    this.registerResponseInterceptor()
  }

  onSessionExpired(handler: SessionExpiredHandler): void {
    this.sessionExpiredHandler = handler
  }

  get<TResponse>(url: string, config?: HttpRequestConfig): Promise<TResponse> {
    return this.request<TResponse>('get', url, undefined, config)
  }

  post<TResponse>(
    url: string,
    body?: unknown,
    config?: HttpRequestConfig,
  ): Promise<TResponse> {
    return this.request<TResponse>('post', url, body, config)
  }

  put<TResponse>(
    url: string,
    body?: unknown,
    config?: HttpRequestConfig,
  ): Promise<TResponse> {
    return this.request<TResponse>('put', url, body, config)
  }

  patch<TResponse>(
    url: string,
    body?: unknown,
    config?: HttpRequestConfig,
  ): Promise<TResponse> {
    return this.request<TResponse>('patch', url, body, config)
  }

  delete<TResponse>(url: string, config?: HttpRequestConfig): Promise<TResponse> {
    return this.request<TResponse>('delete', url, undefined, config)
  }

  private async request<TResponse>(
    method: HttpMethod,
    url: string,
    body?: unknown,
    config?: HttpRequestConfig,
  ): Promise<TResponse> {
    try {
      const response = await this.client.request<TResponse>({
        method,
        url,
        data: body,
        params: config?.params,
        headers: config?.headers,
        signal: config?.signal,
      })

      return response.data
    } catch (error) {
      throw normalizeError(error)
    }
  }

  private registerRequestInterceptor(): void {
    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      const accessToken = tokenStorage.getAccessToken()

      if (accessToken && !this.isRefreshExempt(config.url)) {
        config.headers.set('Authorization', `Bearer ${accessToken}`)
      }

      // Dejar que el navegador establezca el boundary en multipart.
      if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
        config.headers.set('Content-Type', false)
      }

      return config
    })
  }

  private registerResponseInterceptor(): void {
    this.client.interceptors.response.use(
      (response) => response,
      async (error: unknown) => {
        if (!isAxiosError(error) || !error.config) {
          throw normalizeError(error)
        }

        const originalConfig = error.config as RetriableRequestConfig
        const shouldRefresh =
          error.response?.status === HTTP_STATUS.UNAUTHORIZED &&
          !originalConfig.__isRetryAttempt &&
          !this.isRefreshExempt(originalConfig.url)

        if (!shouldRefresh) {
          throw normalizeError(error)
        }

        const accessToken = await this.refreshAccessToken()

        originalConfig.__isRetryAttempt = true
        originalConfig.headers.set('Authorization', `Bearer ${accessToken}`)

        return this.client.request(originalConfig)
      },
    )
  }

  /** Colapsa refreshes concurrentes en una sola petición. */
  private refreshAccessToken(): Promise<string> {
    if (!this.refreshInFlight) {
      this.refreshInFlight = this.performRefresh().finally(() => {
        this.refreshInFlight = null
      })
    }

    return this.refreshInFlight
  }

  private async performRefresh(): Promise<string> {
    const refreshToken = tokenStorage.getRefreshToken()

    if (!refreshToken) {
      await this.expireSession()
      throw authenticationError()
    }

    try {
      const response = await this.refreshClient.post<
        ApiEnvelope<SessionTokensResponse>
      >(API_ENDPOINTS.AUTH.REFRESH, { refresh_token: refreshToken })

      const tokens = response.data.data
      tokenStorage.setTokens(tokens.access_token, tokens.refresh_token)

      return tokens.access_token
    } catch {
      await this.expireSession()
      throw authenticationError()
    }
  }

  private async expireSession(): Promise<void> {
    tokenStorage.clear()
    await this.sessionExpiredHandler?.()
  }

  private isRefreshExempt(url?: string): boolean {
    if (!url) {
      return false
    }

    return REFRESH_EXEMPT_ENDPOINTS.some((endpoint) => url.endsWith(endpoint))
  }
}

export const httpAdapter = new HttpAdapter({
  baseURL: resolveApiBaseUrl(),
})
