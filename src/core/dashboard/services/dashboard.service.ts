import type { GetDashboardPort } from '@/core/dashboard/ports/dashboard.ports'
import type { DashboardSummary } from '@/core/dashboard/entities/view/dashboard.view'
import { GetDashboardUseCase } from '@/core/dashboard/use-cases/get-dashboard.use-case'
import { SingletonBase } from '@/core/shared/base/singleton.base'

export class DashboardService extends SingletonBase {
  private readonly getDashboardUseCase: GetDashboardPort =
    GetDashboardUseCase.getInstance()

  getSummary(): Promise<DashboardSummary> {
    return this.getDashboardUseCase.execute()
  }
}
