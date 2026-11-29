export interface Pagination {
  total: number
  page: number
  limit: number
  total_pages: number
}

export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'cancelled'

export const taskStatuses: TaskStatus[] = ['pending', 'in_progress', 'done', 'cancelled']

export type TaskPriority = 'urgent' | 'medium' | 'low'

export const taskPriorities: TaskPriority[] = ['urgent', 'medium', 'low']

export type TaskPaymentType = 'wage_agreement' | 'attendance_based'

export const taskPaymentTypes: TaskPaymentType[] = [
  'wage_agreement',
  'attendance_based',
]

export interface Assignee {
  id: string
  name: string
  role_title: string | null
}

export interface TaskOrderBrief {
  id: string
  order_number: number
  title: string
  status: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  order_id: string | null
  order: TaskOrderBrief | null
  due_bs_date: string
  due_time: string | null
  priority: string
  status: string
  payment_type: string
  agreed_amount: number | string | null
  employees: Assignee[]
  created_by_id: string | null
  created_at: string | null
  created_at_bs: string | null
  updated_at: string | null
}

export interface TaskListItem {
  id: string
  title: string
  order_id: string | null
  order: TaskOrderBrief | null
  due_bs_date: string
  due_time: string | null
  priority: string
  status: string
  payment_type: string
  agreed_amount: number | string | null
  employees: Assignee[]
  created_at: string | null
  created_at_bs: string | null
}

export interface TaskInput {
  title: string
  description?: string | null
  order_id?: string | null
  due_bs_date: string
  due_time?: string | null
  priority: TaskPriority
  status: TaskStatus
  payment_type: TaskPaymentType
  agreed_amount?: number | null
  employee_ids: string[]
}

export type TaskUpdateInput = Partial<TaskInput>

export interface TaskListFilters {
  search?: string
  status?: TaskStatus
  priority?: TaskPriority
  payment_type?: TaskPaymentType
  order_id?: string
  employee_id?: string
  due_from?: string
  due_to?: string
  page?: number
  limit?: number
}

export interface TaskListResult {
  tasks: TaskListItem[]
  pagination: Pagination
}

export interface TaskOverview {
  total: number
  pending: number
  in_progress: number
  done: number
  cancelled: number
  overdue: number
}

export function isTaskStatus(value: string): value is TaskStatus {
  return taskStatuses.includes(value as TaskStatus)
}

export function isTaskPriority(value: string): value is TaskPriority {
  return taskPriorities.includes(value as TaskPriority)
}

export function isTaskPaymentType(value: string): value is TaskPaymentType {
  return taskPaymentTypes.includes(value as TaskPaymentType)
}

/** A pending or in-progress task whose due date is before today (Nepal time). */
export function isTaskOverdue(task: TaskListItem, today: string): boolean {
  if (task.status !== 'pending' && task.status !== 'in_progress') return false
  return task.due_bs_date < today
}
