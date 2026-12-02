import { useQuery } from '@tanstack/react-query'

import { getAnalyticsReport } from 'src/features/analytics/api/analyticsApi'
import { analyticsKeys } from 'src/features/analytics/api/keys'
import type { AnalyticsFilters } from 'src/features/analytics/types'

export function useAnalyticsReport(filters: AnalyticsFilters, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.report(filters),
    queryFn: async () => (await getAnalyticsReport(filters)).data,
    enabled,
  })
}
