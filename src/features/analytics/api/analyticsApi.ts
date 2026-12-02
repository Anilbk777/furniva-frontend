import { http } from 'src/lib/http'
import type { ApiResponse } from 'src/types/api'
import type {
  AnalyticsData,
  AnalyticsFilters,
  AnalyticsPeriod,
  DashboardData,
} from 'src/features/analytics/types'

export function getDashboard(
  period: AnalyticsPeriod,
): Promise<ApiResponse<DashboardData>> {
  return http
    .get<ApiResponse<DashboardData>>('/analytics/dashboard', { params: { period } })
    .then((r) => r.data)
}

export function getAnalyticsReport(
  filters: AnalyticsFilters,
): Promise<ApiResponse<AnalyticsData>> {
  return http
    .get<ApiResponse<AnalyticsData>>('/analytics', {
      params: {
        from_bs: filters.from_bs,
        to_bs: filters.to_bs,
        granularity: filters.granularity,
        compare: filters.compare,
      },
    })
    .then((r) => r.data)
}
