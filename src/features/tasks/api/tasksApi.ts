import { http } from 'src/lib/http'
import type { ApiResponse } from 'src/types/api'
import type {
  Task,
  TaskInput,
  TaskListFilters,
  TaskListResult,
  TaskOverview,
  TaskUpdateInput,
} from 'src/features/tasks/types'

export function getTasksOverview(): Promise<ApiResponse<TaskOverview>> {
  return http.get<ApiResponse<TaskOverview>>('/tasks/overview').then((r) => r.data)
}

export function listTasks(
  filters: TaskListFilters = {},
): Promise<ApiResponse<TaskListResult>> {
  return http
    .get<ApiResponse<TaskListResult>>('/tasks', {
      params: {
        search: filters.search || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        payment_type: filters.payment_type || undefined,
        order_id: filters.order_id || undefined,
        employee_id: filters.employee_id || undefined,
        due_from: filters.due_from || undefined,
        due_to: filters.due_to || undefined,
        page: filters.page,
        limit: filters.limit,
      },
    })
    .then((r) => r.data)
}

export function getTask(taskId: string): Promise<ApiResponse<Task>> {
  return http.get<ApiResponse<Task>>(`/tasks/${taskId}`).then((r) => r.data)
}

export function createTask(input: TaskInput): Promise<ApiResponse<Task>> {
  return http.post<ApiResponse<Task>>('/tasks', input).then((r) => r.data)
}

export function updateTask(
  taskId: string,
  input: TaskUpdateInput,
): Promise<ApiResponse<Task>> {
  return http.patch<ApiResponse<Task>>(`/tasks/${taskId}`, input).then((r) => r.data)
}

export function deleteTask(taskId: string): Promise<ApiResponse<null>> {
  return http.delete<ApiResponse<null>>(`/tasks/${taskId}`).then((r) => r.data)
}
