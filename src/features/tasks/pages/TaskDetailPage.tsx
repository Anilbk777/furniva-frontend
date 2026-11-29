import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Ban,
  ChevronLeft,
  CircleCheck,
  Clock,
  Hammer,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert } from 'src/components/ui/Alert'
import { Button } from 'src/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from 'src/components/ui/Card'
import { ConfirmDialog } from 'src/components/ui/ConfirmDialog'
import {
  DetailPageSkeleton,
  SkeletonFields,
} from 'src/components/ui/DetailPageSkeleton'
import { Modal, ModalContent } from 'src/components/ui/Modal'
import { Skeleton } from 'src/components/ui/Skeleton'
import { mapApiError } from 'src/features/auth'
import {
  TaskAssignees,
  TaskOverdueBadge,
  TaskPriorityBadge,
  TaskStatusBadge,
} from 'src/features/tasks/components/TaskBits'
import { TaskForm } from 'src/features/tasks/components/TaskForm'
import { useTask } from 'src/features/tasks/hooks/useTask'
import {
  useChangeTaskStatus,
  useDeleteTask,
  useUpdateTask,
} from 'src/features/tasks/hooks/useTaskMutations'
import {
  isTaskOverdue,
  taskStatuses,
  type TaskInput,
  type TaskStatus,
} from 'src/features/tasks/types'
import { todayBsString } from 'src/lib/bsCalendar'
import { formatMoney } from 'src/lib/format'
import { translate } from 'src/lib/i18n'
import { orderDetail, paths } from 'src/lib/paths'
import { formatApiTimeDisplay } from 'src/lib/time'

const statusIcons = {
  pending: Clock,
  in_progress: Hammer,
  done: CircleCheck,
  cancelled: Ban,
} as const

export function TaskDetailPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation(['tasks', 'orders', 'common', 'errors'])
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'
  const today = todayBsString()

  const [editing, setEditing] = useState(false)
  const [formError, setFormError] = useState<string | undefined>()
  const [actionError, setActionError] = useState<string | undefined>()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const task = useTask(taskId)
  const update = useUpdateTask(taskId ?? '')
  const changeStatus = useChangeTaskStatus(taskId ?? '')
  const remove = useDeleteTask(taskId ?? '')

  function handleSave(input: TaskInput): void {
    setFormError(undefined)
    update.mutate(input, {
      onSuccess() {
        setEditing(false)
      },
      onError(error: unknown) {
        setFormError(translate(t, mapApiError(error).messageKey))
      },
    })
  }

  function moveTo(status: TaskStatus): void {
    setActionError(undefined)
    changeStatus.mutate(status, {
      onError(error: unknown) {
        setActionError(translate(t, mapApiError(error).messageKey))
      },
    })
  }

  if (task.isLoading) {
    return (
      <DetailPageSkeleton actions={2}>
        <Card>
          <CardContent className="flex flex-col gap-4 p-5">
            <Skeleton className="h-6 w-28" />
            <SkeletonFields count={4} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-4 p-5">
            <Skeleton className="h-6 w-32" />
            <SkeletonFields count={4} />
          </CardContent>
        </Card>
      </DetailPageSkeleton>
    )
  }

  if (task.isError || !task.data) {
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="error">{t('tasks:loadError')}</Alert>
        <Link
          to={paths.tasks}
          className="self-start font-ui text-sm font-semibold text-primary underline underline-offset-4"
        >
          {t('tasks:backToList')}
        </Link>
      </div>
    )
  }

  const record = task.data
  const overdue = isTaskOverdue(record, today)
  const otherStatuses = taskStatuses.filter((status) => status !== record.status)

  return (
    <div className="flex flex-col gap-6">
      <Link
        to={paths.tasks}
        className="inline-flex items-center gap-1 self-start font-ui text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        {t('tasks:backToList')}
      </Link>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
            {t('tasks:due')}: {record.due_bs_date}
            {record.due_time
              ? ` · ${formatApiTimeDisplay(record.due_time, language)}`
              : ''}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 font-heading text-xl font-bold text-charcoal wrap-anywhere sm:text-2xl">
              {record.title}
            </h2>
            <TaskStatusBadge status={record.status} />
            <TaskPriorityBadge priority={record.priority} />
            {overdue ? <TaskOverdueBadge /> : null}
          </div>
          <p className="mt-1 truncate text-sm text-charcoal-500">
            {record.employees.length > 0
              ? record.employees.map((employee) => employee.name).join(', ')
              : t('tasks:unassigned')}
          </p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:flex-wrap">
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" className="size-4 shrink-0" />
            {t('common:edit')}
          </Button>
          <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{t('common:delete')}</span>
          </Button>
        </div>
      </div>

      {actionError ? <Alert variant="error">{actionError}</Alert> : null}

      <Card>
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <CardTitle>{t('tasks:status')}</CardTitle>
            <CardDescription>{t('tasks:statusHint')}</CardDescription>
          </div>
        </div>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {otherStatuses.map((status) => {
              const Icon = statusIcons[status]
              return (
                <Button
                  key={status}
                  variant={status === 'cancelled' ? 'outlined' : 'secondary'}
                  disabled={changeStatus.isPending}
                  onClick={() => moveTo(status)}
                  className={status === 'cancelled' ? 'text-danger-700' : undefined}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="truncate">
                    {translate(t, `tasks.statuses.${status}`)}
                  </span>
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardContent className="flex flex-col gap-4 p-5">
            <CardTitle>{t('tasks:sections.work')}</CardTitle>
            <p className="whitespace-pre-wrap text-sm text-charcoal wrap-anywhere">
              {record.description || t('tasks:descriptionEmpty')}
            </p>
            <div className="flex flex-col gap-1 border-t border-line pt-3">
              <span className="font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                {t('tasks:order')}
              </span>
              {record.order ? (
                <Link
                  to={orderDetail(record.order.id)}
                  className="min-w-0 font-ui text-sm font-semibold text-primary underline-offset-4 hover:underline wrap-anywhere"
                >
                  {t('orders:orderNumber', { number: record.order.order_number })} ·{' '}
                  {record.order.title}
                </Link>
              ) : (
                <span className="text-sm text-charcoal-500">
                  {t('tasks:noOrder')}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardContent className="flex flex-col gap-4 p-5">
            <CardTitle>{t('tasks:sections.payment')}</CardTitle>
            <dl className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-charcoal-500">
                  {t('tasks:paymentType')}
                </dt>
                <dd className="font-ui text-sm font-semibold text-charcoal">
                  {translate(t, `tasks.paymentTypes.${record.payment_type}`)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-sm text-charcoal-500">
                  {t('tasks:agreedAmount')}
                </dt>
                <dd className="font-ui text-base font-semibold text-primary">
                  {record.agreed_amount !== null
                    ? formatMoney(record.agreed_amount, language)
                    : t('tasks:attendanceCovered')}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardContent className="flex flex-col gap-4 p-5">
            <CardTitle>{t('tasks:sections.schedule')}</CardTitle>
            <dl className="flex flex-col gap-3">
              <div>
                <dt className="font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                  {t('tasks:dueDate')}
                </dt>
                <dd className="mt-1 text-sm text-charcoal">{record.due_bs_date}</dd>
              </div>
              <div>
                <dt className="font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                  {t('tasks:dueTime')}
                </dt>
                <dd className="mt-1 text-sm text-charcoal">
                  {formatApiTimeDisplay(record.due_time, language)}
                </dd>
              </div>
              <div>
                <dt className="font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
                  {t('tasks:createdAt')}
                </dt>
                <dd className="mt-1 text-sm text-charcoal">
                  {record.created_at_bs ?? '—'}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="min-w-0 lg:col-span-2">
          <CardContent className="flex flex-col gap-4 p-5">
            <CardTitle>{t('tasks:sections.assignees')}</CardTitle>
            <TaskAssignees employees={record.employees} />
          </CardContent>
        </Card>
      </div>

      <Modal
        open={editing}
        onOpenChange={(open) => {
          setEditing(open)
          if (!open) setFormError(undefined)
        }}
      >
        <ModalContent
          title={t('tasks:editTitle')}
          description={t('tasks:editSubtitle')}
          closeLabel={t('common:close')}
        >
          <TaskForm
            task={record}
            pending={update.isPending}
            error={formError}
            submitLabel={t('common:save')}
            onSave={handleSave}
            onCancel={() => {
              setEditing(false)
              setFormError(undefined)
            }}
          />
        </ModalContent>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t('tasks:deleteTitle', { title: record.title })}
        description={t('tasks:deleteBody')}
        confirmLabel={t('common:confirm')}
        cancelLabel={t('common:cancel')}
        pending={remove.isPending}
        onConfirm={() => {
          remove.mutate(undefined, {
            onSuccess() {
              setConfirmDelete(false)
              navigate(paths.tasks, { replace: true })
            },
            onError(error: unknown) {
              setConfirmDelete(false)
              setActionError(translate(t, mapApiError(error).messageKey))
            },
          })
        }}
      />
    </div>
  )
}
