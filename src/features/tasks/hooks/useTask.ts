import { useQuery } from '@tanstack/react-query'

import { getTask } from 'src/features/tasks/api/tasksApi'
import { taskKeys } from 'src/features/tasks/api/keys'

export function useTask(
  taskId: string | undefined,
  options: { enabled?: boolean } = {},
) {
  const enabled = Boolean(taskId) && (options.enabled ?? true)
  return useQuery({
    queryKey: taskKeys.detail(taskId ?? ''),
    queryFn: async () => (await getTask(taskId ?? '')).data,
    enabled,
  })
}
