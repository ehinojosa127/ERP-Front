import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  GetMovementQuery,
  GetMovementsQuery,
} from '@/core/movements/entities/query/movement.queries'
import type { Movement } from '@/core/movements/entities/view/movement.view'

export interface GetMovementsPort {
  execute(query: GetMovementsQuery): Promise<PaginatedResult<Movement>>
}

export interface GetMovementPort {
  execute(query: GetMovementQuery): Promise<Movement>
}
