import { z } from 'zod'

import type {
  TaskInput,
  TaskPaymentType,
  TaskPriority,
  TaskStatus,
} from 'src/features/tasks/types'
import { parseBsDate } from 'src/lib/bsCalendar'
import { parseApiTime } from 'src/lib/time'

export const taskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'errors.required')
      .max(150, 'errors.taskTitleLength'),
    description: z.string().trim().max(1000, 'errors.taskDescriptionLength'),
    order_id: z.string().trim(),
    due_bs_date: z.string().trim(),
    due_time: z.string().trim(),
    priority: z.string().trim().min(1, 'errors.taskPriorityInvalid'),
    status: z.string().trim().min(1, 'errors.taskStatusInvalid'),
    payment_type: z.string().trim().min(1, 'errors.taskPaymentTypeInvalid'),
    agreed_amount: z.string().trim(),
    employee_ids: z.array(z.string()).min(1, 'errors.taskAssigneesRequired'),
  })
  .superRefine((values, ctx) => {
    if (!parseBsDate(values.due_bs_date)) {
      ctx.addIssue({
        code: 'custom',
        path: ['due_bs_date'],
        message: 'errors.taskBsDateInvalid',
      })
    }

    if (values.due_time && !parseApiTime(values.due_time)) {
      ctx.addIssue({
        code: 'custom',
        path: ['due_time'],
        message: 'errors.taskTimeInvalid',
      })
    }

    if (values.payment_type === 'wage_agreement') {
      const amount = Number(values.agreed_amount)
      if (!values.agreed_amount || Number.isNaN(amount) || amount <= 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['agreed_amount'],
          message: 'errors.taskWageAmountRequired',
        })
      }
    }
  })

export type TaskValues = z.input<typeof taskSchema>

function nullable(value: string): string | null {
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

export function toTaskInput(values: TaskValues): TaskInput {
  const paymentType = values.payment_type as TaskPaymentType
  return {
    title: values.title.trim(),
    description: nullable(values.description),
    order_id: nullable(values.order_id),
    due_bs_date: values.due_bs_date.trim(),
    due_time: nullable(values.due_time),
    priority: values.priority as TaskPriority,
    status: values.status as TaskStatus,
    payment_type: paymentType,
    agreed_amount:
      paymentType === 'wage_agreement' ? Number(values.agreed_amount) : null,
    employee_ids: values.employee_ids,
  }
}
