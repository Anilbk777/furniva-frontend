import { toNepaliDigits } from 'src/lib/bsDate'
import { translate } from 'src/lib/i18n'

type Translator = (key: never) => unknown

export type AnalyticsLanguage = 'en' | 'ne'

const CASH_IN_KINDS = new Set([
  'income',
  'advance_received',
  'payment_received',
  'loan_taken',
])
const CASH_OUT_KINDS = new Set([
  'expense',
  'employee_advance',
  'employee_salary',
  'payment_made',
  'loan_given',
])

export function txDirection(kind: string): 'in' | 'out' | 'none' {
  if (CASH_IN_KINDS.has(kind)) return 'in'
  if (CASH_OUT_KINDS.has(kind)) return 'out'
  return 'none'
}

export function txKindLabel(t: Translator, kind: string): string {
  return translate(t, `analytics.txKinds.${kind}`)
}

export function paymentMethodLabel(
  t: Translator,
  method: string | null,
): string {
  return method
    ? translate(t, `analytics.paymentMethods.${method}`)
    : translate(t, 'analytics.paymentMethods.none')
}

export function orderStatusLabel(t: Translator, status: string): string {
  return translate(t, `orders.statuses.${status}`)
}

export function orderPriorityLabel(t: Translator, priority: string): string {
  return translate(t, `orders.priorities.${priority}`)
}

export function taskStatusLabel(t: Translator, status: string): string {
  return translate(t, `tasks.statuses.${status}`)
}

export function taskPriorityLabel(t: Translator, priority: string): string {
  return translate(t, `tasks.priorities.${priority}`)
}

/** Short label for a chart axis: a BS month name or an MM-DD day. */
export function bucketAxisLabel(t: Translator, bucket: string): string {
  const month = /^(\d{4})-(\d{2})$/.exec(bucket)
  if (month?.[2]) {
    return translate(t, `common.bsMonths.${Number(month[2])}`)
  }
  return bucket.length === 10 ? bucket.slice(5) : bucket
}

/** Full label for a chart tooltip: "Shrawan 2082" or the BS date. */
export function bucketTitle(
  t: Translator,
  language: AnalyticsLanguage,
  bucket: string,
): string {
  const month = /^(\d{4})-(\d{2})$/.exec(bucket)
  if (month?.[1] && month[2]) {
    const year =
      language === 'ne' ? toNepaliDigits(month[1]) : String(month[1])
    return `${translate(t, `common.bsMonths.${Number(month[2])}`)} ${year}`
  }
  return language === 'ne' ? toNepaliDigits(bucket) : bucket
}
