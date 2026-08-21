import { isAxiosError } from 'axios'
import { ApiError } from '@/core/shared/entities/api-error.entity'
import type { ApiErrorPayload } from '@/core/shared/entities/api-response.entity'
import {
  API_ERROR_KIND,
  type ApiErrorKind,
} from '@/core/shared/enums/api-error-kind.enum'
import { HTTP_STATUS } from '@/core/shared/enums/http-status.enum'

const FALLBACK_MESSAGES: Record<ApiErrorKind, string> = {
  [API_ERROR_KIND.NETWORK]:
    'No se pudo contactar al servidor. Revisa tu conexión e inténtalo de nuevo.',
  [API_ERROR_KIND.VALIDATION]: 'Revisa los datos ingresados.',
  [API_ERROR_KIND.AUTHENTICATION]: 'Tu sesión expiró. Inicia sesión nuevamente.',
  [API_ERROR_KIND.AUTHORIZATION]: 'No tienes permisos para realizar esta acción.',
  [API_ERROR_KIND.NOT_FOUND]: 'No se encontró el recurso solicitado.',
  [API_ERROR_KIND.CONFLICT]:
    'No se puede completar la operación por un conflicto con registros existentes.',
  [API_ERROR_KIND.SERVER]: 'Ocurrió un error en el servidor. Inténtalo más tarde.',
  [API_ERROR_KIND.UNKNOWN]: 'Ocurrió un error inesperado.',
}

const TECHNICAL_ERROR_MESSAGE =
  'No se puede completar la operación porque hay información relacionada en el sistema.'

function resolveKind(status: number): ApiErrorKind {
  switch (status) {
    case HTTP_STATUS.NETWORK_ERROR:
      return API_ERROR_KIND.NETWORK
    case HTTP_STATUS.UNAUTHORIZED:
      return API_ERROR_KIND.AUTHENTICATION
    case HTTP_STATUS.FORBIDDEN:
      return API_ERROR_KIND.AUTHORIZATION
    case HTTP_STATUS.NOT_FOUND:
      return API_ERROR_KIND.NOT_FOUND
    case HTTP_STATUS.CONFLICT:
      return API_ERROR_KIND.CONFLICT
    case HTTP_STATUS.UNPROCESSABLE_ENTITY:
      return API_ERROR_KIND.VALIDATION
    default:
      return status >= HTTP_STATUS.INTERNAL_SERVER_ERROR
        ? API_ERROR_KIND.SERVER
        : API_ERROR_KIND.UNKNOWN
  }
}

function firstFieldError(
  errors: ApiErrorPayload['errors'] | undefined,
): string | undefined {
  if (!errors) {
    return undefined
  }

  for (const value of Object.values(errors)) {
    const first = value.find(
      (item): item is string => typeof item === 'string' && item.trim().length > 0,
    )

    if (first) {
      return first
    }
  }

  return undefined
}

/** Oculta fugas de SQL / mensajes de driver de base de datos. */
function humanizeMessage(message: string, kind: ApiErrorKind): string {
  const trimmed = message.trim()

  if (!trimmed) {
    return FALLBACK_MESSAGES[kind]
  }

  if (
    /SQLSTATE|Integrity constraint|foreign key constraint|Connection:|Host:|SQL:/i.test(
      trimmed,
    )
  ) {
    return TECHNICAL_ERROR_MESSAGE
  }

  return trimmed
}

export function normalizeError(error: unknown): ApiError {
  if (ApiError.isApiError(error)) {
    return new ApiError({
      kind: error.kind,
      status: error.status,
      message: humanizeMessage(error.message, error.kind),
      fieldErrors: error.fieldErrors,
      cause: error.cause ?? error,
    })
  }

  if (isAxiosError<ApiErrorPayload>(error)) {
    const status = error.response?.status ?? HTTP_STATUS.NETWORK_ERROR
    const kind = resolveKind(status)
    const payload = error.response?.data
    const fieldMessage = firstFieldError(payload?.errors)
    const rawMessage = fieldMessage ?? payload?.message ?? FALLBACK_MESSAGES[kind]

    return new ApiError({
      kind,
      status,
      message: humanizeMessage(rawMessage, kind),
      fieldErrors: payload?.errors ?? {},
      cause: error,
    })
  }

  const kind = API_ERROR_KIND.UNKNOWN
  const raw =
    error instanceof Error
      ? error.message
      : FALLBACK_MESSAGES[kind]

  return new ApiError({
    kind,
    status: HTTP_STATUS.NETWORK_ERROR,
    message: humanizeMessage(raw, kind),
    cause: error,
  })
}

export function authenticationError(message?: string): ApiError {
  return new ApiError({
    kind: API_ERROR_KIND.AUTHENTICATION,
    status: HTTP_STATUS.UNAUTHORIZED,
    message: message ?? FALLBACK_MESSAGES[API_ERROR_KIND.AUTHENTICATION],
  })
}
