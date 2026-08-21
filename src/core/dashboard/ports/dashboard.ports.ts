export interface GetDashboardPort {
  execute(): Promise<import('@/core/dashboard/entities/view/dashboard.view').DashboardSummary>
}
