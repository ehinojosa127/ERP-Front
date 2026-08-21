import {
  API_ERROR_KIND,
  type ApiErrorKind,
} from '@/core/shared/enums/api-error-kind.enum'

interface ApiErrorParams {
  kind: ApiErrorKind
  message: string
  status: number
  fieldErrors?: Record<string, string[]>
  cause?: unknown
}

/** Error de API ya normalizado: la UI nunca ve un `AxiosError` crudo. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number
  readonly fieldErrors: Record<string, string[]>
  readonly cause: unknown

  constructor(params: ApiErrorParams) {
    super(params.message)
    this.name = 'ApiError'
    this.kind = params.kind
    this.status = params.status
    this.fieldErrors = params.fieldErrors ?? {}
    this.cause = params.cause
  }

  get isValidation(): boolean {
    return this.kind === API_ERROR_KIND.VALIDATION
  }

  get isAuthentication(): boolean {
    return this.kind === API_ERROR_KIND.AUTHENTICATION
  }

  get isAuthorization(): boolean {
    return this.kind === API_ERROR_KIND.AUTHORIZATION
  }

  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }

  static isApiError(error: unknown): error is ApiError {
    return error instanceof ApiError
  }
}
