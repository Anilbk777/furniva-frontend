import type {
  AnalyticsFilters,
  AnalyticsPeriod,
} from 'src/features/analytics/types'

export const analyticsKeys = {
  all: ['analytics'] as const,
  dashboard: (period: AnalyticsPeriod) =>
    ['analytics', 'dashboard', period] as const,
  report: (filters: AnalyticsFilters) =>
    ['analytics', 'report', filters] as const,
}
