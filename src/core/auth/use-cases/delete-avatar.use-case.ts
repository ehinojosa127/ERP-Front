import type { DeleteAvatarPort } from '@/core/auth/ports/profile.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class DeleteAvatarUseCase
  extends SingletonBase
  implements DeleteAvatarPort
{
  async execute(): Promise<void> {
    await httpAdapter.delete<ApiEnvelope<{ avatar_url: string | null }>>(
      API_ENDPOINTS.PROFILE.AVATAR,
    )
  }
}
