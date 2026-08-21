import {
  toAuthUser,
  type AuthUser,
  type AuthUserResponse,
} from '@/core/auth/entities/view/auth-user.view'
import type { GetCurrentUserPort } from '@/core/auth/ports/auth.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class GetCurrentUserUseCase
  extends SingletonBase
  implements GetCurrentUserPort
{
  async execute(): Promise<AuthUser> {
    const response = await httpAdapter.get<ApiEnvelope<AuthUserResponse>>(
      API_ENDPOINTS.AUTH.ME,
    )

    return toAuthUser(response.data)
  }
}
