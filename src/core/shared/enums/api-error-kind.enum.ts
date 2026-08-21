export const API_ERROR_KIND = {
  NETWORK: 'network',
  VALIDATION: 'validation',
  AUTHENTICATION: 'authentication',
  AUTHORIZATION: 'authorization',
  NOT_FOUND: 'not-found',
  CONFLICT: 'conflict',
  SERVER: 'server',
  UNKNOWN: 'unknown',
} as const

export type ApiErrorKind = (typeof API_ERROR_KIND)[keyof typeof API_ERROR_KIND]
