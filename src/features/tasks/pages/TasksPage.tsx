import { useEffect, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Ban,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Hammer,
  Loader2,
  Plus,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert } from 'src/components/ui/Alert'
import { BsDatePicker } from 'src/components/ui/BsDatePicker'
import { Button } from 'src/components/ui/Button'
import { Card } from 'src/components/ui/Card'
import { FormField } from 'src/components/ui/FormField'
import { Modal, ModalContent } from 'src/components/ui/Modal'
import { SearchInput } from 'src/components/ui/SearchInput'
import { Select } from 'src/components/ui/Select'
import { Skeleton } from 'src/components/ui/Skeleton'
import { StatCard } from 'src/components/ui/StatCard'
import { mapApiError } from 'src/features/auth'
import { useEmployeesCursor } from 'src/features/employees'
import {
  TaskAssigneeAvatars,
  TaskOverdueBadge,
  TaskPriorityBadge,
  TaskStatusBadge,
} from 'src/features/tasks/components/TaskBits'
import { TaskForm } from 'src/features/tasks/components/TaskForm'
import { useTasks } from 'src/features/tasks/hooks/useTasks'
import { useTasksOverview } from 'src/features/tasks/hooks/useTasksOverview'
import { useCreateTask } from 'src/features/tasks/hooks/useTaskMutations'
import {
  isTaskOverdue,
  taskPaymentTypes,
  taskPriorities,
  taskStatuses,
  type TaskInput,
  type TaskListItem,
  type TaskPaymentType,
  type TaskPriority,
  type TaskStatus,
} from 'src/features/tasks/types'
import { parseBsDate, todayBsString } from 'src/lib/bsCalendar'
import { cn } from 'src/lib/cn'
import { formatMoney } from 'src/lib/format'
import { translate } from 'src/lib/i18n'
import { orderDetail, taskDetail } from 'src/lib/paths'
import { formatApiTimeDisplay } from 'src/lib/time'

const PAGE_SIZE = 10

const statusIcons = {
  pending: Clock,
  in_progress: Hammer,
  done: CircleCheck,
  cancelled: Ban,
} as const

export function TasksPage() {
  const { t, i18n } = useTranslation(['tasks', 'orders', 'common', 'errors'])
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'
  const today = todayBsString()

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [status, setStatus] = useState<TaskStatus | ''>('')
  const [priority, setPriority] = useState<TaskPriority | ''>('')
  const [paymentType, setPaymentType] = useState<TaskPaymentType | ''>('')
  const [employeeId, setEmployeeId] = useState('')
  const [fromInput, setFromInput] = useState('')
  const [toInput, setToInput] = useState('')
  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [formError, setFormError] = useState<string | undefined>()

  const create = useCreateTask()
  const overview = useTasksOverview()
  const employees = useEmployeesCursor({ is_active: true, limit: 100 })
  const employeeRows = employees.data?.pages.flatMap((page) => page.employees) ?? []

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  const fromValue = parseBsDate(fromInput) ? fromInput.trim() : undefined
  const toValue = parseBsDate(toInput) ? toInput.trim() : undefined
  const rangeInvalid = Boolean(fromValue && toValue && fromValue > toValue)
  const dueFrom = rangeInvalid ? undefined : fromValue
  const dueTo = rangeInvalid ? undefined : toValue

  const tasks = useTasks({
    search: debouncedSearch || undefined,
    status: status || undefined,
    priority: priority || undefined,
    payment_type: paymentType || undefined,
    employee_id: employeeId || undefined,
    due_from: dueFrom,
    due_to: dueTo,
    page,
    limit: PAGE_SIZE,
  })

  function resetPage(): void {
    setPage(1)
  }

  function clearFilters(): void {
    setSearch('')
    setDebouncedSearch('')
    setStatus('')
    setPriority('')
    setPaymentType('')
    setEmployeeId('')
    setFromInput('')
    setToInput('')
    setPage(1)
  }

  function handleCreate(input: TaskInput): void {
    setFormError(undefined)
    create.mutate(input, {
      onSuccess() {
        setFormOpen(false)
        clearFilters()
      },
      onError(error: unknown) {
        setFormError(translate(t, mapApiError(error).messageKey))
      },
    })
  }

  const result = tasks.data
  const rows = result?.tasks ?? []
  const totalPages = result?.pagination.total_pages ?? 1
  const stats = overview.data
  const statsLoading = overview.isLoading
  const statValue = (value: number | undefined): number | string =>
    overview.isError ? '—' : (value ?? 0)
  const filtered =
    Boolean(debouncedSearch) ||
    status !== '' ||
    priority !== '' ||
    paymentType !== '' ||
    Boolean(employeeId) ||
    Boolean(dueFrom) ||
    Boolean(dueTo)
  const filtersActive =
    Boolean(debouncedSearch) ||
    status !== '' ||
    priority !== '' ||
    paymentType !== '' ||
    Boolean(employeeId) ||
    Boolean(fromInput) ||
    Boolean(toInput)

  const statusFilters: Array<{ key: TaskStatus; value?: number }> = [
    { key: 'pending', value: stats?.pending },
    { key: 'in_progress', value: stats?.in_progress },
    { key: 'done', value: stats?.done },
    { key: 'cancelled', value: stats?.cancelled },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-bold text-charcoal sm:text-2xl">
            {t('tasks:title')}
          </h2>
          <p className="mt-1 text-sm text-charcoal-500">{t('tasks:subtitle')}</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="w-full sm:w-auto">
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">{t('tasks:add')}</span>
        </Button>
      </div>

      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
        aria-busy={statsLoading || undefined}
      >
        <StatCard
          label={t('tasks:overview.total')}
          value={statValue(stats?.total)}
          loading={statsLoading}
          icon={<ClipboardList aria-hidden="true" className="size-4" />}
          active={status === ''}
          onClick={() => {
            setStatus('')
            resetPage()
          }}
        />
        {statusFilters.map(({ key, value }) => {
          const Icon = statusIcons[key]
          return (
            <StatCard
              key={key}
              label={translate(t, `tasks.overview.${key}`)}
              value={statValue(value)}
              loading={statsLoading}
              icon={<Icon aria-hidden="true" className="size-4" />}
              active={status === key}
              onClick={() => {
                setStatus((current) => (current === key ? '' : key))
                resetPage()
              }}
            />
          )
        })}
        <StatCard
          label={t('tasks:overview.overdue')}
          value={statValue(stats?.overdue)}
          loading={statsLoading}
          icon={<AlertTriangle aria-hidden="true" className="size-4" />}
        />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex w-full items-center gap-3 sm:max-w-md">
            <SearchInput
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                resetPage()
              }}
              placeholder={t('tasks:searchPlaceholder')}
              aria-label={t('common:search')}
            />
            {tasks.isFetching && !tasks.isLoading ? (
              <Loader2
                aria-hidden="true"
                className="size-4 shrink-0 animate-spin text-charcoal-400"
              />
            ) : null}
          </div>
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <Select
              aria-label={t('tasks:filterStatus')}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as TaskStatus | '')
                resetPage()
              }}
            >
              <option value="">{t('tasks:allStatuses')}</option>
              {taskStatuses.map((value) => (
                <option key={value} value={value}>
                  {translate(t, `tasks.statuses.${value}`)}
                </option>
              ))}
            </Select>
            <Select
              aria-label={t('tasks:filterPriority')}
              value={priority}
              onChange={(event) => {
                setPriority(event.target.value as TaskPriority | '')
                resetPage()
              }}
            >
              <option value="">{t('tasks:allPriorities')}</option>
              {taskPriorities.map((value) => (
                <option key={value} value={value}>
                  {translate(t, `tasks.priorities.${value}`)}
                </option>
              ))}
            </Select>
            <Select
              aria-label={t('tasks:filterPayment')}
              value={paymentType}
              onChange={(event) => {
                setPaymentType(event.target.value as TaskPaymentType | '')
                resetPage()
              }}
            >
              <option value="">{t('tasks:allPayments')}</option>
              {taskPaymentTypes.map((value) => (
                <option key={value} value={value}>
                  {translate(t, `tasks.paymentTypes.${value}`)}
                </option>
              ))}
            </Select>
            <div className="flex flex-col gap-1">
              <Select
                aria-label={t('tasks:filterEmployee')}
                value={employeeId}
                onChange={(event) => {
                  setEmployeeId(event.target.value)
                  resetPage()
                }}
              >
                <option value="">{t('tasks:allEmployees')}</option>
                {employeeRows.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </Select>
              {employees.hasNextPage ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={employees.isFetchingNextPage}
                  onClick={() => void employees.fetchNextPage()}
                >
                  {t('tasks:loadMore')}
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-sm bg-canvas-alt p-3">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <FormField
              id="tasks-due-from"
              label={t('tasks:dueFrom')}
              error={rangeInvalid ? t('tasks:rangeInvalid') : undefined}
            >
              {(describedBy) => (
                <BsDatePicker
                  id="tasks-due-from"
                  value={fromInput}
                  onChange={setFromInput}
                  language={language}
                  openLabel={t('common:pickDate')}
                  placeholder="2083-08-01"
                  invalid={rangeInvalid}
                  describedBy={describedBy}
                />
              )}
            </FormField>
            <FormField id="tasks-due-to" label={t('tasks:dueTo')}>
              {(describedBy) => (
                <BsDatePicker
                  id="tasks-due-to"
                  value={toInput}
                  onChange={setToInput}
                  language={language}
                  openLabel={t('common:pickDate')}
                  placeholder="2083-08-30"
                  invalid={rangeInvalid}
                  describedBy={describedBy}
                />
              )}
            </FormField>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-end">
              <Button
                size="sm"
                variant="secondary"
                onClick={clearFilters}
                disabled={!filtersActive}
              >
                {t('tasks:resetFilters')}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {tasks.isError ? <Alert variant="error">{t('tasks:loadError')}</Alert> : null}

      {tasks.isLoading ? (
        <Card className="overflow-hidden">
          <div className="divide-y divide-line">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-5 py-4">
                <Skeleton className="size-10 shrink-0 rounded-sm" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="hidden h-4 w-24 md:block" />
                <Skeleton className="h-5 w-16 rounded-pill" />
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {!tasks.isLoading && !tasks.isError && rows.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <span className="grid size-12 place-items-center rounded-pill bg-wood-100 text-primary">
            <ClipboardList aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="font-heading text-lg font-bold text-charcoal">
              {filtered ? t('tasks:emptyFilteredTitle') : t('tasks:emptyTitle')}
            </p>
            <p className="mt-1 text-sm text-charcoal-500">
              {filtered ? t('tasks:emptyFilteredBody') : t('tasks:emptyBody')}
            </p>
          </div>
          {!filtered ? (
            <Button onClick={() => setFormOpen(true)}>
              <Plus aria-hidden="true" className="size-4" />
              {t('tasks:add')}
            </Button>
          ) : null}
        </Card>
      ) : null}

      {rows.length > 0 ? (
        <Card
          className={cn(
            'overflow-hidden transition-opacity',
            tasks.isFetching ? 'opacity-60' : '',
          )}
        >
          <ul className="divide-y divide-line md:hidden">
            {rows.map((task) => (
              <TaskMobileRow
                key={task.id}
                task={task}
                language={language}
                today={today}
              />
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left md:min-w-150">
              <thead className="bg-canvas-alt">
                <tr className="font-ui text-[11px] uppercase tracking-wide text-charcoal-400">
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {t('tasks:columns.task')}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-3 font-semibold lg:table-cell"
                  >
                    {t('tasks:columns.order')}
                  </th>
                  <th
                    scope="col"
                    className="hidden px-5 py-3 font-semibold xl:table-cell"
                  >
                    {t('tasks:columns.due')}
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-right font-semibold"
                  >
                    {t('tasks:columns.payment')}
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {t('tasks:columns.status')}
                  </th>
                  <th scope="col" className="w-12 px-2 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    language={language}
                    today={today}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {result && totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            className="flex-1 sm:flex-none"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
          >
            {t('tasks:previous')}
          </Button>
          <span className="order-first w-full text-center font-ui text-sm text-charcoal-500 sm:order-0 sm:w-auto">
            {t('tasks:pageOf', { page, total: totalPages })}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            className="flex-1 sm:flex-none"
            onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
          >
            {t('tasks:next')}
          </Button>
        </div>
      ) : null}

      <Modal
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setFormError(undefined)
        }}
      >
        <ModalContent
          title={t('tasks:addTitle')}
          description={t('tasks:addSubtitle')}
          closeLabel={t('common:close')}
        >
          <TaskForm
            pending={create.isPending}
            error={formError}
            onSave={handleCreate}
            onCancel={() => {
              setFormOpen(false)
              setFormError(undefined)
            }}
            submitLabel={t('tasks:create')}
          />
        </ModalContent>
      </Modal>
    </div>
  )
}

function dueLabel(task: TaskListItem, language: 'en' | 'ne'): string {
  if (!task.due_time) return task.due_bs_date
  return `${task.due_bs_date} · ${formatApiTimeDisplay(task.due_time, language)}`
}

function paymentLabel(
  task: TaskListItem,
  language: 'en' | 'ne',
  attendanceLabel: string,
): string {
  if (task.payment_type === 'attendance_based') return attendanceLabel
  return formatMoney(task.agreed_amount, language)
}

function TaskMobileRow({
  task,
  language,
  today,
}: {
  task: TaskListItem
  language: 'en' | 'ne'
  today: string
}) {
  const { t } = useTranslation(['tasks', 'orders'])
  const overdue = isTaskOverdue(task, today)

  return (
    <li>
      <Link
        to={taskDetail(task.id)}
        className="flex items-start gap-3 p-4 transition-colors hover:bg-card-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 truncate font-ui text-sm font-semibold text-charcoal">
              {task.title}
            </p>
            <TaskStatusBadge status={task.status} />
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <TaskPriorityBadge priority={task.priority} />
            {overdue ? <TaskOverdueBadge /> : null}
            {task.order ? (
              <span className="font-ui text-xs text-charcoal-500">
                {t('orders:orderNumber', { number: task.order.order_number })}
              </span>
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-ui text-xs text-charcoal-500">
            <span className={cn(overdue && 'font-semibold text-danger-700')}>
              {t('tasks:due')}: {dueLabel(task, language)}
            </span>
            <span className="font-semibold text-charcoal">
              {paymentLabel(task, language, t('tasks:attendanceCovered'))}
            </span>
          </div>
          <div className="mt-2">
            <TaskAssigneeAvatars employees={task.employees} />
          </div>
        </div>
        <ChevronRight
          aria-hidden="true"
          className="mt-2 size-4 shrink-0 text-charcoal-400"
        />
      </Link>
    </li>
  )
}

function TaskRow({
  task,
  language,
  today,
}: {
  task: TaskListItem
  language: 'en' | 'ne'
  today: string
}) {
  const { t } = useTranslation(['tasks', 'orders'])
  const navigate = useNavigate()
  const overdue = isTaskOverdue(task, today)

  function handleRowClick(event: MouseEvent<HTMLTableRowElement>): void {
    if ((event.target as HTMLElement).closest('a, button')) return
    navigate(taskDetail(task.id))
  }

  return (
    <tr
      onClick={handleRowClick}
      className="group cursor-pointer transition-colors hover:bg-card-alt"
    >
      <td className="px-5 py-3">
        <Link
          to={taskDetail(task.id)}
          className="flex flex-col gap-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="flex items-center gap-2">
            <span className="min-w-0 truncate font-ui text-sm font-semibold text-charcoal">
              {task.title}
            </span>
            {overdue ? <TaskOverdueBadge /> : null}
          </span>
          <span className="flex items-center gap-2">
            <TaskPriorityBadge priority={task.priority} />
            <TaskAssigneeAvatars employees={task.employees} />
          </span>
        </Link>
      </td>
      <td className="hidden px-5 py-3 lg:table-cell">
        {task.order ? (
          <Link
            to={orderDetail(task.order.id)}
            className="block truncate font-ui text-sm text-primary underline-offset-4 hover:underline"
          >
            {t('orders:orderNumber', { number: task.order.order_number })} ·{' '}
            {task.order.title}
          </Link>
        ) : (
          <span className="font-ui text-sm text-charcoal-400">—</span>
        )}
      </td>
      <td className="hidden whitespace-nowrap px-5 py-3 font-ui text-sm xl:table-cell">
        <span className={cn(overdue ? 'font-semibold text-danger-700' : 'text-charcoal-500')}>
          {dueLabel(task, language)}
        </span>
      </td>
      <td className="whitespace-nowrap px-5 py-3 text-right font-ui text-sm font-semibold text-charcoal">
        {paymentLabel(task, language, t('tasks:attendanceCovered'))}
      </td>
      <td className="px-5 py-3">
        <TaskStatusBadge status={task.status} />
      </td>
      <td className="px-2 py-3 text-right">
        <Link
          to={taskDetail(task.id)}
          aria-label={t('tasks:view', { title: task.title })}
          className="inline-grid size-9 place-items-center rounded-sm text-charcoal-400 transition-all group-hover:translate-x-0.5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </td>
    </tr>
  )
}
