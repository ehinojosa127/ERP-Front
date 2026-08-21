import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'
import type { GetMovementQuery } from '@/core/movements/entities/query/movement.queries'
import {
  toMovement,
  type Movement,
  type MovementResponse,
} from '@/core/movements/entities/view/movement.view'
import type { GetMovementPort } from '@/core/movements/ports/movements.ports'

export class GetMovementUseCase extends SingletonBase implements GetMovementPort {
  async execute(query: GetMovementQuery): Promise<Movement> {
    const response = await httpAdapter.get<ApiEnvelope<MovementResponse>>(
      API_ENDPOINTS.MOVEMENTS.BY_ID(query.id),
    )

    return toMovement(response.data)
  }
}
