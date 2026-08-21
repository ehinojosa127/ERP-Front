import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import {
  toUser,
  type User,
  type UserResponse,
} from '@/core/users/entities/view/user.view'
import type { GetUserPort } from '@/core/users/ports/users.ports'

export class GetUserUseCase extends SingletonBase implements GetUserPort {
  async execute(userId: number): Promise<User> {
    const response = await httpAdapter.get<ApiEnvelope<UserResponse>>(
      API_ENDPOINTS.USERS.BY_ID(userId),
    )

    return toUser(response.data)
  }
}
