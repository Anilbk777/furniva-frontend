import { useQuery } from '@tanstack/react-query'

import { getTasksOverview } from 'src/features/tasks/api/tasksApi'
import { taskKeys } from 'src/features/tasks/api/keys'

export function useTasksOverview() {
  return useQuery({
    queryKey: taskKeys.overview,
    queryFn: async () => (await getTasksOverview()).data,
  })
}
