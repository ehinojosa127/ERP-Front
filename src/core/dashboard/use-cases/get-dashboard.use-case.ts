import type { GetDashboardPort } from '@/core/dashboard/ports/dashboard.ports'
import {
  toDashboardSummary,
  type DashboardSummary,
  type DashboardSummaryResponse,
} from '@/core/dashboard/entities/view/dashboard.view'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type { ApiEnvelope } from '@/core/shared/entities/api-response.entity'

export class GetDashboardUseCase
  extends SingletonBase
  implements GetDashboardPort
{
  async execute(): Promise<DashboardSummary> {
    const response = await httpAdapter.get<
      ApiEnvelope<DashboardSummaryResponse>
    >(API_ENDPOINTS.DASHBOARD.BASE)

    return toDashboardSummary(response.data)
  }
}
