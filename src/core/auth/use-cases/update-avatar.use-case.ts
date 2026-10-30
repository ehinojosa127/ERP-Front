import type { UpdateAvatarPort } from '@/core/auth/ports/profile.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import { resolveMediaUrl } from '@/core/shared/utils/api-base-url.util'

export class UpdateAvatarUseCase
  extends SingletonBase
  implements UpdateAvatarPort
{
  async execute(file: Blob): Promise<string | null> {
    const body = new FormData()
    body.append('avatar', file, 'avatar.jpg')

    const response = await httpAdapter.post<
      ApiEnvelope<{ avatar_url: string | null }>
    >(API_ENDPOINTS.PROFILE.AVATAR, body)

    // En Capacitor `/storage/...` apunta a https://localhost; hay que absolutizar.
    // En web con API relativa, resolveMediaUrl deja la ruta igual.
    return resolveMediaUrl(response.data.avatar_url)
  }
}
