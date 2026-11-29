import type { TaskListFilters } from 'src/features/tasks/types'

export const taskKeys = {
  all: ['tasks'] as const,
  overview: ['tasks', 'overview'] as const,
  list: (filters: TaskListFilters) => ['tasks', 'list', filters] as const,
  detail: (taskId: string) => ['tasks', 'detail', taskId] as const,
}
