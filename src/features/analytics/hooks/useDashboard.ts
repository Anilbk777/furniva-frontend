import { useQuery } from '@tanstack/react-query'

import { getDashboard } from 'src/features/analytics/api/analyticsApi'
import { analyticsKeys } from 'src/features/analytics/api/keys'
import type { AnalyticsPeriod } from 'src/features/analytics/types'

export function useDashboard(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: analyticsKeys.dashboard(period),
    queryFn: async () => (await getDashboard(period)).data,
  })
}
