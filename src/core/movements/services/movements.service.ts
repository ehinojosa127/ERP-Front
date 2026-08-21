import { SingletonBase } from '@/core/shared/base/singleton.base'
import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  GetMovementQuery,
  GetMovementsQuery,
} from '@/core/movements/entities/query/movement.queries'
import type { Movement } from '@/core/movements/entities/view/movement.view'
import type {
  GetMovementPort,
  GetMovementsPort,
} from '@/core/movements/ports/movements.ports'
import { GetMovementUseCase } from '@/core/movements/use-cases/get-movement.use-case'
import { GetMovementsUseCase } from '@/core/movements/use-cases/get-movements.use-case'

export class MovementsService extends SingletonBase {
  private readonly getMovementsUseCase: GetMovementsPort =
    GetMovementsUseCase.getInstance()

  private readonly getMovementUseCase: GetMovementPort =
    GetMovementUseCase.getInstance()

  getMovements(query: GetMovementsQuery): Promise<PaginatedResult<Movement>> {
    return this.getMovementsUseCase.execute(query)
  }

  getMovement(query: GetMovementQuery): Promise<Movement> {
    return this.getMovementUseCase.execute(query)
  }
}
