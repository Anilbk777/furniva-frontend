import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert } from 'src/components/ui/Alert'
import { BsDatePicker } from 'src/components/ui/BsDatePicker'
import { Button } from 'src/components/ui/Button'
import { FormField } from 'src/components/ui/FormField'
import { IconButton } from 'src/components/ui/IconButton'
import { Input } from 'src/components/ui/Input'
import { Label } from 'src/components/ui/Label'
import { Select } from 'src/components/ui/Select'
import { Skeleton } from 'src/components/ui/Skeleton'
import { Time12Picker } from 'src/components/ui/Time12Picker'
import { useEmployeesCursor } from 'src/features/employees'
import { useOrdersCursor } from 'src/features/orders'
import {
  taskSchema,
  toTaskInput,
  type TaskValues,
} from 'src/features/tasks/schemas/task.schemas'
import {
  taskPaymentTypes,
  taskPriorities,
  taskStatuses,
  type Assignee,
  type Task,
  type TaskInput,
} from 'src/features/tasks/types'
import { cn } from 'src/lib/cn'
import { translate } from 'src/lib/i18n'

function defaults(task?: Task): TaskValues {
  return {
    title: task?.title ?? '',
    description: task?.description ?? '',
    order_id: task?.order_id ?? '',
    due_bs_date: task?.due_bs_date ?? '',
    due_time: task?.due_time ?? '',
    priority: task?.priority ?? 'medium',
    status: task?.status ?? 'pending',
    payment_type: task?.payment_type ?? 'wage_agreement',
    agreed_amount:
      task?.agreed_amount !== null && task?.agreed_amount !== undefined
        ? String(task.agreed_amount)
        : '',
    employee_ids: task?.employees.map((employee) => employee.id) ?? [],
  }
}

export interface TaskFormProps {
  task?: Task
  pending?: boolean
  error?: string
  onSave: (input: TaskInput) => void
  onCancel?: () => void
  submitLabel?: string
}

export function TaskForm({
  task,
  pending = false,
  error,
  onSave,
  onCancel,
  submitLabel,
}: TaskFormProps) {
  const { t, i18n } = useTranslation(['tasks', 'orders', 'errors', 'common'])
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: defaults(task),
  })

  const paymentType = useWatch({ control, name: 'payment_type' })

  function fieldError(message?: string): string | undefined {
    return message ? translate(t, message) : undefined
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit((values) => onSave(toTaskInput(values)))(event)}
      className="flex flex-col gap-6"
    >
      {error ? <Alert variant="error">{error}</Alert> : null}

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
          {t('tasks:sections.work')}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              id="task-title"
              label={t('tasks:itemTitle')}
              error={fieldError(errors.title?.message)}
            >
              {(describedBy) => (
                <Input
                  id="task-title"
                  placeholder={t('tasks:titlePlaceholder')}
                  aria-invalid={errors.title ? true : undefined}
                  aria-describedby={describedBy}
                  {...register('title')}
                />
              )}
            </FormField>
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor="task-description">{t('tasks:description')}</Label>
            <textarea
              id="task-description"
              rows={3}
              placeholder={t('tasks:descriptionPlaceholder')}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={errors.description ? 'task-description-error' : undefined}
              className="w-full rounded-sm border border-line bg-card-alt px-3 py-2 text-base text-charcoal placeholder:text-charcoal-400 aria-invalid:border-danger"
              {...register('description')}
            />
            {errors.description?.message ? (
              <p
                id="task-description-error"
                role="alert"
                className="font-ui text-sm text-danger-700"
              >
                {fieldError(errors.description.message)}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <FormField
              id="task-order"
              label={t('tasks:order')}
              error={fieldError(errors.order_id?.message)}
            >
              {(describedBy) => (
                <Controller
                  control={control}
                  name="order_id"
                  render={({ field }) => (
                    <OrderPicker
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      current={task?.order ?? null}
                      describedBy={describedBy}
                    />
                  )}
                />
              )}
            </FormField>
          </div>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="mb-1 font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
          {t('tasks:sections.schedule')}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="task-due-date"
            label={t('tasks:dueDate')}
            error={fieldError(errors.due_bs_date?.message)}
          >
            {(describedBy) => (
              <Controller
                control={control}
                name="due_bs_date"
                render={({ field }) => (
                  <BsDatePicker
                    id="task-due-date"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    language={language}
                    openLabel={t('common:pickDate')}
                    placeholder="2083-08-15"
                    invalid={Boolean(errors.due_bs_date)}
                    describedBy={describedBy}
                  />
                )}
              />
            )}
          </FormField>

          <FormField
            id="task-due-time"
            label={t('tasks:dueTime')}
            error={fieldError(errors.due_time?.message)}
          >
            {(describedBy) => (
              <Controller
                control={control}
                name="due_time"
                render={({ field }) => (
                  <Time12Picker
                    id="task-due-time"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    invalid={Boolean(errors.due_time)}
                    describedBy={describedBy}
                  />
                )}
              />
            )}
          </FormField>

          <FormField
            id="task-priority"
            label={t('tasks:priority')}
            error={fieldError(errors.priority?.message)}
          >
            {(describedBy) => (
              <Select
                id="task-priority"
                aria-invalid={errors.priority ? true : undefined}
                aria-describedby={describedBy}
                {...register('priority')}
              >
                {taskPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {translate(t, `tasks.priorities.${priority}`)}
                  </option>
                ))}
              </Select>
            )}
          </FormField>

          <FormField
            id="task-status"
            label={t('tasks:status')}
            error={fieldError(errors.status?.message)}
          >
            {(describedBy) => (
              <Select
                id="task-status"
                aria-invalid={errors.status ? true : undefined}
                aria-describedby={describedBy}
                {...register('status')}
              >
                {taskStatuses.map((status) => (
                  <option key={status} value={status}>
                    {translate(t, `tasks.statuses.${status}`)}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="mb-1 font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
          {t('tasks:sections.payment')}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="task-payment-type"
            label={t('tasks:paymentType')}
            error={fieldError(errors.payment_type?.message)}
          >
            {(describedBy) => (
              <Select
                id="task-payment-type"
                aria-invalid={errors.payment_type ? true : undefined}
                aria-describedby={describedBy}
                {...register('payment_type')}
              >
                {taskPaymentTypes.map((type) => (
                  <option key={type} value={type}>
                    {translate(t, `tasks.paymentTypes.${type}`)}
                  </option>
                ))}
              </Select>
            )}
          </FormField>

          {paymentType === 'wage_agreement' ? (
            <FormField
              id="task-agreed-amount"
              label={t('tasks:agreedAmount')}
              hint={t('tasks:agreedAmountHint')}
              error={fieldError(errors.agreed_amount?.message)}
            >
              {(describedBy) => (
                <Input
                  id="task-agreed-amount"
                  inputMode="decimal"
                  placeholder="0"
                  aria-invalid={errors.agreed_amount ? true : undefined}
                  aria-describedby={describedBy}
                  {...register('agreed_amount')}
                />
              )}
            </FormField>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="mb-1 font-ui text-xs font-semibold uppercase tracking-wide text-charcoal-400">
          {t('tasks:sections.assignees')}
        </legend>
        <div className="flex flex-col gap-1.5">
          <p className="font-ui text-xs text-charcoal-500">{t('tasks:assigneesHint')}</p>
          <Controller
            control={control}
            name="employee_ids"
            render={({ field }) => (
              <AssigneePicker
                value={field.value}
                onChange={field.onChange}
                initial={task?.employees ?? []}
                invalid={Boolean(errors.employee_ids)}
              />
            )}
          />
          {errors.employee_ids?.message ? (
            <p role="alert" className="font-ui text-sm text-danger-700">
              {fieldError(errors.employee_ids.message)}
            </p>
          ) : null}
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <Button type="submit" loading={pending}>
          {submitLabel ?? t('tasks:create')}
        </Button>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={pending}>
            {t('common:cancel')}
          </Button>
        ) : null}
      </div>
    </form>
  )
}

function OrderPicker({
  value,
  onChange,
  onBlur,
  current,
  describedBy,
}: {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  current: Task['order']
  describedBy?: string
}) {
  const { t } = useTranslation(['tasks', 'orders'])
  const orders = useOrdersCursor({ limit: 10 })
  const rows = orders.data?.pages.flatMap((page) => page.orders) ?? []
  const missingCurrent =
    current && !rows.some((row) => row.id === current.id) ? current : null

  return (
    <div className="flex flex-col gap-2">
      <Select
        id="task-order"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-describedby={describedBy}
        disabled={orders.isLoading && !current}
      >
        <option value="">{t('tasks:orderPlaceholder')}</option>
        {missingCurrent ? (
          <option value={missingCurrent.id}>
            {t('orders:orderNumber', { number: missingCurrent.order_number })} ·{' '}
            {missingCurrent.title}
          </option>
        ) : null}
        {rows.map((order) => (
          <option key={order.id} value={order.id}>
            {t('orders:orderNumber', { number: order.order_number })} · {order.title}
          </option>
        ))}
      </Select>
      {orders.hasNextPage ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={orders.isFetchingNextPage}
          onClick={() => void orders.fetchNextPage()}
        >
          {t('tasks:loadMore')}
        </Button>
      ) : null}
    </div>
  )
}

function AssigneePicker({
  value,
  onChange,
  initial,
  invalid,
}: {
  value: string[]
  onChange: (value: string[]) => void
  initial: Assignee[]
  invalid?: boolean
}) {
  const { t } = useTranslation('tasks')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [picked, setPicked] = useState<Map<string, Assignee>>(() => new Map())

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  const employees = useEmployeesCursor({
    is_active: true,
    search: debouncedSearch || undefined,
    limit: 10,
  })
  const rows = employees.data?.pages.flatMap((page) => page.employees) ?? []

  const known = new Map<string, Assignee>()
  for (const employee of initial) known.set(employee.id, employee)
  for (const employee of picked.values()) known.set(employee.id, employee)
  for (const employee of rows) {
    known.set(employee.id, {
      id: employee.id,
      name: employee.name,
      role_title: employee.role_title,
    })
  }

  const selected = value
    .map((id) => known.get(id))
    .filter((employee): employee is Assignee => Boolean(employee))

  function toggle(employeeId: string): void {
    if (value.includes(employeeId)) {
      setPicked((prev) => {
        if (!prev.has(employeeId)) return prev
        const next = new Map(prev)
        next.delete(employeeId)
        return next
      })
      onChange(value.filter((id) => id !== employeeId))
      return
    }
    const row = rows.find((employee) => employee.id === employeeId)
    if (row) {
      setPicked((prev) =>
        new Map(prev).set(employeeId, {
          id: row.id,
          name: row.name,
          role_title: row.role_title,
        }),
      )
    }
    onChange([...value, employeeId])
  }

  return (
    <div className="flex flex-col gap-3">
      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {selected.map((employee) => (
            <li key={employee.id}>
              <span className="inline-flex min-h-9 items-center gap-1 rounded-pill bg-wood-100 pl-3 pr-1 font-ui text-xs font-semibold text-primary">
                {employee.name}
                <IconButton
                  label={t('removeAssignee', { name: employee.name })}
                  variant="outlined"
                  size="icon"
                  className="size-7 min-h-7 rounded-pill border-0 bg-transparent"
                  onClick={() => toggle(employee.id)}
                >
                  <X aria-hidden="true" className="size-3.5" />
                </IconButton>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal-400"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('searchAssignees')}
          aria-label={t('searchAssignees')}
          aria-invalid={invalid ? true : undefined}
          className="pl-10"
        />
      </div>

      {employees.isLoading ? (
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-sm border border-line bg-card-alt p-3 font-ui text-sm text-charcoal-500">
          {t('noEmployeesFound')}
        </p>
      ) : (
        <ul className="max-h-56 divide-y divide-line overflow-y-auto rounded-sm border border-line">
          {rows.map((employee) => {
            const checked = value.includes(employee.id)
            return (
              <li key={employee.id}>
                <label
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2 transition-colors hover:bg-card-alt',
                    checked && 'bg-canvas-alt',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(employee.id)}
                    className="size-4 shrink-0 accent-primary"
                  />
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
                </label>
              </li>
            )
          })}
        </ul>
      )}

      {employees.hasNextPage ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={employees.isFetchingNextPage}
          onClick={() => void employees.fetchNextPage()}
        >
          {t('loadMore')}
        </Button>
      ) : null}
    </div>
  )
}
