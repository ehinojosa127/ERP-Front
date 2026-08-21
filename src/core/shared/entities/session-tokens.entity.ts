/** Respuesta cruda de `/auth/login`, `/auth/refresh` y `/auth/register`. */
export interface SessionTokensResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface SessionTokens {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export function toSessionTokens(response: SessionTokensResponse): SessionTokens {
  return {
    accessToken: response.access_token,
    refreshToken: response.refresh_token,
    tokenType: response.token_type,
    expiresIn: response.expires_in,
  }
}
