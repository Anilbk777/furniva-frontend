import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { listTasks } from 'src/features/tasks/api/tasksApi'
import { taskKeys } from 'src/features/tasks/api/keys'
import type { TaskListFilters } from 'src/features/tasks/types'

export function useTasks(filters: TaskListFilters) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: async () => (await listTasks(filters)).data,
    placeholderData: keepPreviousData,
  })
}
