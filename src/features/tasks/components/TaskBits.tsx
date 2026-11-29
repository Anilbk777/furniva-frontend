import { useTranslation } from 'react-i18next'

import {
  taskPriorities,
  taskStatuses,
  type Assignee,
  type TaskPriority,
  type TaskStatus,
} from 'src/features/tasks/types'
import { cn } from 'src/lib/cn'
import { translate } from 'src/lib/i18n'

const statusClass: Record<TaskStatus, string> = {
  pending: 'bg-canvas-alt text-charcoal-500',
  in_progress: 'bg-wood-100 text-primary',
  done: 'bg-pine-50 text-pine-800',
  cancelled: 'bg-danger-50 text-danger-800',
}

const priorityClass: Record<TaskPriority, string> = {
  urgent: 'bg-danger-50 text-danger-800',
  medium: 'bg-wood-100 text-primary',
  low: 'bg-canvas-alt text-charcoal-500',
}

export function TaskStatusBadge({ status }: { status: string }) {
  const { t } = useTranslation('tasks')
  const value = (taskStatuses.includes(status as TaskStatus) ? status : 'pending') as TaskStatus
  return (
    <span
      className={cn(
        'whitespace-nowrap rounded-pill px-2 py-0.5 font-ui text-[10px] font-semibold',
        statusClass[value],
      )}
    >
      {translate(t, `tasks.statuses.${value}`)}
    </span>
  )
}

export function TaskPriorityBadge({ priority }: { priority: string }) {
  const { t } = useTranslation('tasks')
  const value = (
    taskPriorities.includes(priority as TaskPriority) ? priority : 'medium'
  ) as TaskPriority
  return (
    <span
      className={cn(
        'whitespace-nowrap rounded-pill px-2 py-0.5 font-ui text-[10px] font-semibold',
        priorityClass[value],
      )}
    >
      {translate(t, `tasks.priorities.${value}`)}
    </span>
  )
}

export function TaskOverdueBadge() {
  const { t } = useTranslation('tasks')
  return (
    <span className="whitespace-nowrap rounded-pill bg-danger-50 px-2 py-0.5 font-ui text-[10px] font-semibold text-danger-800">
      {t('overdue')}
    </span>
  )
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] ?? '?'
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : ''
  return `${first}${last ?? ''}`.toUpperCase()
}

/** Compact avatar stack for list rows. */
export function TaskAssigneeAvatars({
  employees,
  max = 3,
}: {
  employees: Assignee[]
  max?: number
}) {
  const { t } = useTranslation('tasks')

  if (employees.length === 0) {
    return <span className="font-ui text-xs text-charcoal-400">{t('unassigned')}</span>
  }

  const shown = employees.slice(0, max)
  const extra = employees.length - shown.length

  return (
    <span className="flex items-center gap-1.5">
      <span className="flex -space-x-2">
        {shown.map((employee) => (
          <span
            key={employee.id}
            title={employee.name}
            className="grid size-7 place-items-center rounded-pill border border-card bg-wood-100 font-ui text-[10px] font-semibold text-primary"
          >
            {initials(employee.name)}
          </span>
        ))}
        {extra > 0 ? (
          <span className="grid size-7 place-items-center rounded-pill border border-card bg-canvas-alt font-ui text-[10px] font-semibold text-charcoal-500">
            +{extra}
          </span>
        ) : null}
      </span>
      <span className="min-w-0 truncate font-ui text-xs text-charcoal-500">
        {employees.map((employee) => employee.name).join(', ')}
      </span>
    </span>
  )
}

/** Full assignee list for the detail page. */
export function TaskAssignees({ employees }: { employees: Assignee[] }) {
  const { t } = useTranslation('tasks')

  if (employees.length === 0) {
    return <p className="text-sm text-charcoal-500">{t('unassigned')}</p>
  }

  return (
    <ul className="flex flex-col gap-2">
      {employees.map((employee) => (
        <li key={employee.id} className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-wood-100 font-ui text-xs font-semibold text-primary">
            {initials(employee.name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-ui text-sm font-semibold text-charcoal">
              {employee.name}
            </span>
            {employee.role_title ? (
              <span className="mt-0.5 block truncate font-ui text-xs text-charcoal-500">
                {employee.role_title}
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
