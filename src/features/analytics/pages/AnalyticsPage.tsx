import { useState, type ReactNode } from 'react'
import {
  Banknote,
  CircleDollarSign,
  ClipboardList,
  RefreshCw,
  Receipt,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert } from 'src/components/ui/Alert'
import { BsDatePicker } from 'src/components/ui/BsDatePicker'
import { Button } from 'src/components/ui/Button'
import { Card } from 'src/components/ui/Card'
import { FormField } from 'src/components/ui/FormField'
import { Select } from 'src/components/ui/Select'
import { Skeleton } from 'src/components/ui/Skeleton'
import { StatCard } from 'src/components/ui/StatCard'
import {
  BarChart,
  BarList,
  DeltaHint,
  EmptyNote,
  MiniStat,
  Panel,
  type ChartPoint,
  type ChartSeries,
} from 'src/features/analytics/components/ChartBits'
import { useAnalyticsReport } from 'src/features/analytics/hooks/useAnalyticsReport'
import {
  bucketAxisLabel,
  bucketTitle,
  orderPriorityLabel,
  orderStatusLabel,
  paymentMethodLabel,
  txKindLabel,
} from 'src/features/analytics/labels'
import {
  granularities,
  type AnalyticsData,
  type AnalyticsFilters,
  type Granularity,
} from 'src/features/analytics/types'
import { formatBsDate, parseBsDate, todayBsString } from 'src/lib/bsCalendar'
import { cn } from 'src/lib/cn'
import { formatMoney, formatNumber } from 'src/lib/format'
import { translate } from 'src/lib/i18n'

function firstOfMonth(bsDate: string): string {
  const parsed = parseBsDate(bsDate)
  return parsed
    ? formatBsDate({ year: parsed.year, month: parsed.month, day: 1 })
    : bsDate
}

export function AnalyticsPage() {
  const { t, i18n } = useTranslation(['analytics', 'orders', 'tasks', 'common'])
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'
  const today = todayBsString()
  const initialFrom = firstOfMonth(today)

  const [fromInput, setFromInput] = useState(initialFrom)
  const [toInput, setToInput] = useState(today)
  const [granularity, setGranularity] = useState<Granularity>('auto')
  const [compare, setCompare] = useState(false)
  const [formError, setFormError] = useState<string | undefined>()
  const [filters, setFilters] = useState<AnalyticsFilters>({
    from_bs: initialFrom,
    to_bs: today,
    granularity: 'auto',
    compare: false,
  })

  const report = useAnalyticsReport(filters)

  function handleApply(): void {
    const from = parseBsDate(fromInput)
    const to = parseBsDate(toInput)
    if (!from || !to) {
      setFormError(t('analytics:report.dateInvalid'))
      return
    }

    const fromBs = formatBsDate(from)
    const toBs = formatBsDate(to)
    if (fromBs > toBs) {
      setFormError(t('analytics:report.rangeInvalid'))
      return
    }

    setFormError(undefined)
    setFilters({ from_bs: fromBs, to_bs: toBs, granularity, compare })
  }

  function handleReset(): void {
    setFromInput(initialFrom)
    setToInput(today)
    setGranularity('auto')
    setCompare(false)
    setFormError(undefined)
    setFilters({
      from_bs: initialFrom,
      to_bs: today,
      granularity: 'auto',
      compare: false,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-bold text-charcoal sm:text-2xl">
          {t('analytics:reportTitle')}
        </h2>
        <p className="mt-1 text-sm text-charcoal-500">
          {t('analytics:reportSubtitle')}
        </p>
        {report.data ? (
          <p className="mt-1 font-ui text-xs text-charcoal-400">
            {t('analytics:rangeText', {
              label: report.data.range.label,
              fiscal: report.data.range.fiscal_year,
            })}{' '}
            · {translate(t, `analytics.report.granularities.${report.data.granularity}`)}
          </p>
        ) : null}
      </div>

      <Card>
        <div className="flex flex-col gap-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FormField id="analytics-from" label={t('analytics:report.from')}>
              {(describedBy) => (
                <BsDatePicker
                  id="analytics-from"
                  value={fromInput}
                  onChange={setFromInput}
                  language={language}
                  openLabel={t('common:pickDate')}
                  placeholder="2083-08-01"
                  describedBy={describedBy}
                  invalid={Boolean(formError)}
                />
              )}
            </FormField>
            <FormField id="analytics-to" label={t('analytics:report.to')}>
              {(describedBy) => (
                <BsDatePicker
                  id="analytics-to"
                  value={toInput}
                  onChange={setToInput}
                  language={language}
                  openLabel={t('common:pickDate')}
                  placeholder="2083-08-30"
                  describedBy={describedBy}
                  invalid={Boolean(formError)}
                />
              )}
            </FormField>
            <FormField
              id="analytics-granularity"
              label={t('analytics:report.granularity')}
            >
              {(describedBy) => (
                <Select
                  id="analytics-granularity"
                  value={granularity}
                  aria-describedby={describedBy}
                  onChange={(event) =>
                    setGranularity(event.target.value as Granularity)
                  }
                >
                  {granularities.map((value) => (
                    <option key={value} value={value}>
                      {translate(t, `analytics.report.granularities.${value}`)}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <div className="flex items-end">
              <label
                htmlFor="analytics-compare"
                className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-sm border border-line bg-card-alt px-3 font-ui text-sm text-charcoal"
              >
                <input
                  id="analytics-compare"
                  type="checkbox"
                  checked={compare}
                  onChange={(event) => setCompare(event.target.checked)}
                  className="size-4 shrink-0 accent-wood-600"
                />
                <span className="min-w-0">{t('analytics:report.compare')}</span>
              </label>
            </div>
          </div>

          {formError ? <Alert variant="error">{formError}</Alert> : null}

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={handleReset}>
              {t('analytics:report.reset')}
            </Button>
            <Button size="sm" onClick={handleApply}>
              {t('analytics:report.apply')}
            </Button>
          </div>
        </div>
      </Card>

      {report.isError ? (
        <Alert
          variant="error"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <span>{t('analytics:reportError')}</span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void report.refetch()}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            {t('analytics:retry')}
          </Button>
        </Alert>
      ) : null}

      {report.isLoading ? <ReportSkeleton /> : null}

      {!report.isLoading && !report.isError && report.data ? (
        <ReportBody
          data={report.data}
          language={language}
          dimmed={report.isFetching}
        />
      ) : null}
    </div>
  )
}

function ReportBody({
  data,
  language,
  dimmed,
}: {
  data: AnalyticsData
  language: 'en' | 'ne'
  dimmed: boolean
}) {
  const { t } = useTranslation(['analytics', 'orders', 'tasks', 'common'])
  const n = (value: number) => formatNumber(value, language, 0)
  const money = (value: number) => formatMoney(value, language)
  const percent = (value: number) => `${formatNumber(value, language, 1)}%`

  const { kpis, series, breakdowns, top, comparison } = data
  const { orders, money: moneyKpis, receivables, workforce, tasks } = kpis
  const NetIcon = moneyKpis.net_cash_flow >= 0 ? TrendingUp : TrendingDown
  const bookedInPeriod = series.orders.reduce(
    (sum, point) => sum + point.booked_value,
    0,
  )

  const cashSeries: ChartSeries[] = [
    {
      key: 'cash_in',
      label: t('analytics:series.cashIn'),
      barClass: 'bg-pine-500',
    },
    {
      key: 'cash_out',
      label: t('analytics:series.cashOut'),
      barClass: 'bg-wood-500',
    },
  ]
  const cashPoints: ChartPoint[] = series.cash_flow.map((point) => ({
    key: point.bucket,
    label: bucketAxisLabel(t, point.bucket),
    title: bucketTitle(t, language, point.bucket),
    values: { cash_in: point.cash_in, cash_out: point.cash_out },
  }))

  const orderSeries: ChartSeries[] = [
    {
      key: 'count',
      label: t('analytics:series.orders'),
      barClass: 'bg-wood-600',
    },
  ]
  const orderPoints: ChartPoint[] = series.orders.map((point) => ({
    key: point.bucket,
    label: bucketAxisLabel(t, point.bucket),
    title: bucketTitle(t, language, point.bucket),
    values: { count: point.count },
  }))

  const attendanceSeries: ChartSeries[] = [
    {
      key: 'present',
      label: t('analytics:series.present'),
      barClass: 'bg-pine-500',
    },
    {
      key: 'half_day',
      label: t('analytics:series.halfDay'),
      barClass: 'bg-amber-400',
    },
    {
      key: 'absent',
      label: t('analytics:series.absent'),
      barClass: 'bg-danger-500',
    },
    {
      key: 'leave',
      label: t('analytics:series.leave'),
      barClass: 'bg-charcoal-300',
    },
  ]
  const attendancePoints: ChartPoint[] = series.attendance.map((point) => ({
    key: point.bucket,
    label: bucketAxisLabel(t, point.bucket),
    title: bucketTitle(t, language, point.bucket),
    values: {
      present: point.present,
      half_day: point.half_day,
      absent: point.absent,
      leave: point.leave,
    },
  }))

  const taskSeries: ChartSeries[] = [
    {
      key: 'pending',
      label: t('analytics:series.pending'),
      barClass: 'bg-amber-400',
    },
    {
      key: 'in_progress',
      label: t('analytics:series.inProgress'),
      barClass: 'bg-wood-400',
    },
    {
      key: 'done',
      label: t('analytics:series.done'),
      barClass: 'bg-pine-500',
    },
    {
      key: 'cancelled',
      label: t('analytics:series.cancelled'),
      barClass: 'bg-charcoal-300',
    },
  ]
  const taskPoints: ChartPoint[] = series.tasks.map((point) => ({
    key: point.bucket,
    label: bucketAxisLabel(t, point.bucket),
    title: bucketTitle(t, language, point.bucket),
    values: {
      pending: point.pending,
      in_progress: point.in_progress,
      done: point.done,
      cancelled: point.cancelled,
    },
  }))

  return (
    <div
      className={cn(
        'flex flex-col gap-6 transition-opacity',
        dimmed ? 'opacity-70' : '',
      )}
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label={t('analytics:kpis.cashIn')}
          value={money(moneyKpis.cash_in)}
          hint={
            comparison ? (
              <DeltaHint changePct={comparison.cash_in.change_pct} />
            ) : undefined
          }
          icon={<Banknote aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.cashOut')}
          value={money(moneyKpis.cash_out)}
          hint={
            comparison ? (
              <DeltaHint changePct={comparison.cash_out.change_pct} />
            ) : undefined
          }
          icon={<Wallet aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.netCashFlow')}
          value={money(moneyKpis.net_cash_flow)}
          hint={
            comparison ? (
              <DeltaHint changePct={comparison.net_cash_flow.change_pct} />
            ) : undefined
          }
          icon={<NetIcon aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.bookedValue')}
          value={money(orders.booked_value)}
          hint={
            comparison ? (
              <DeltaHint changePct={comparison.booked_value.change_pct} />
            ) : undefined
          }
          icon={<Receipt aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.ordersCreated')}
          value={n(orders.created)}
          hint={
            comparison ? (
              <DeltaHint changePct={comparison.orders_created.change_pct} />
            ) : undefined
          }
          icon={<ClipboardList aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.transactions')}
          value={n(moneyKpis.transactions_count)}
          hint={
            comparison ? (
              <DeltaHint
                changePct={comparison.transactions_count.change_pct}
              />
            ) : undefined
          }
          icon={<Receipt aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.receivable')}
          value={money(receivables.order_remaining)}
          icon={<CircleDollarSign aria-hidden="true" className="size-4" />}
        />
        <StatCard
          label={t('analytics:kpis.attendanceRate')}
          value={percent(workforce.attendance.attendance_rate)}
          hint={t('analytics:hints.presentDays', {
            count: workforce.attendance.present,
          })}
          icon={<Users aria-hidden="true" className="size-4" />}
        />
      </div>

      {comparison ? (
        <p className="-mt-3 font-ui text-xs text-charcoal-500">
          {t('analytics:report.previousPeriod')}
        </p>
      ) : null}

      <Panel title={t('analytics:report.totals')}>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
          <MiniStat
            label={t('analytics:kpis.deliveredOrders')}
            value={n(orders.delivered)}
          />
          <MiniStat
            label={t('analytics:kpis.deliveredValue')}
            value={money(orders.delivered_value)}
          />
          <MiniStat
            label={t('analytics:kpis.avgOrderValue')}
            value={money(orders.avg_order_value)}
          />
          <MiniStat
            label={t('analytics:kpis.cancelledOrders')}
            value={n(orders.cancelled)}
          />
          <MiniStat
            label={t('analytics:kpis.employeesActive')}
            value={n(workforce.employees_active)}
          />
          <MiniStat
            label={t('analytics:kpis.monthlySalary')}
            value={money(workforce.monthly_salary)}
          />
          <MiniStat
            label={t('analytics:kpis.overtimeHours')}
            value={`${n(workforce.attendance.overtime_hours)} ${t('analytics:attendance.hours')}`}
          />
          <MiniStat
            label={t('analytics:kpis.partyReceivable')}
            value={money(receivables.party_receivable)}
          />
          <MiniStat
            label={t('analytics:kpis.partyPayable')}
            value={money(receivables.party_payable)}
          />
          <MiniStat
            label={t('analytics:kpis.tasksOpen')}
            value={n(tasks.pending + tasks.in_progress)}
          />
        </div>
      </Panel>

      <section className="flex flex-col gap-3">
        <h3 className="font-ui text-[11px] font-semibold uppercase tracking-wide text-charcoal-500">
          {t('analytics:sections.trends')}
        </h3>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel
            title={t('analytics:sections.cashFlow')}
            subtitle={t('analytics:subtitles.cashFlow')}
          >
            <BarChart
              series={cashSeries}
              points={cashPoints}
              formatValue={money}
              emptyLabel={t('analytics:report.emptySeries')}
            />
          </Panel>
          <Panel
            title={t('analytics:report.chartOrders')}
            subtitle={t('analytics:report.ordersValue', {
              amount: money(bookedInPeriod),
            })}
          >
            <BarChart
              series={orderSeries}
              points={orderPoints}
              formatValue={n}
              emptyLabel={t('analytics:report.emptySeries')}
            />
          </Panel>
          <Panel title={t('analytics:report.chartAttendance')}>
            <BarChart
              series={attendanceSeries}
              points={attendancePoints}
              formatValue={n}
              emptyLabel={t('analytics:report.emptySeries')}
              mode="stacked"
            />
          </Panel>
          <Panel title={t('analytics:report.chartTasks')}>
            <BarChart
              series={taskSeries}
              points={taskPoints}
              formatValue={n}
              emptyLabel={t('analytics:report.emptySeries')}
              mode="stacked"
            />
          </Panel>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-ui text-[11px] font-semibold uppercase tracking-wide text-charcoal-500">
          {t('analytics:sections.breakdowns')}
        </h3>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t('analytics:breakdowns.byTxKind')}>
            <BarList
              items={breakdowns.by_tx_kind.map((point) => ({
                key: point.kind,
                label: txKindLabel(t, point.kind),
                value: point.amount,
                hint: t('analytics:hints.transactionsCount', {
                  count: point.count,
                }),
              }))}
              formatValue={money}
              emptyLabel={t('analytics:report.noBreakdown')}
            />
          </Panel>
          <Panel title={t('analytics:breakdowns.byPaymentMethod')}>
            <BarList
              items={breakdowns.by_payment_method.map((point) => ({
                key: point.payment_method ?? 'none',
                label: paymentMethodLabel(t, point.payment_method),
                value: point.amount,
                hint: t('analytics:hints.transactionsCount', {
                  count: point.count,
                }),
              }))}
              formatValue={money}
              emptyLabel={t('analytics:report.noBreakdown')}
              variant="secondary"
            />
          </Panel>
          <Panel title={t('analytics:breakdowns.byOrderStatus')}>
            <BarList
              items={breakdowns.by_order_status.map((point) => ({
                key: point.status,
                label: orderStatusLabel(t, point.status),
                value: point.count,
                hint: money(point.value),
              }))}
              formatValue={n}
              emptyLabel={t('analytics:report.noBreakdown')}
              variant="tertiary"
            />
          </Panel>
          <Panel title={t('analytics:breakdowns.byCategory')}>
            <BarList
              items={breakdowns.by_category.map((point) => ({
                key: point.category,
                label: point.category,
                value: point.value,
                hint: n(point.count),
              }))}
              formatValue={money}
              emptyLabel={t('analytics:report.noBreakdown')}
            />
          </Panel>
          <Panel title={t('analytics:breakdowns.byPriority')}>
            <BarList
              items={breakdowns.by_priority.map((point) => ({
                key: point.priority,
                label: orderPriorityLabel(t, point.priority),
                value: point.value,
                hint: n(point.count),
              }))}
              formatValue={money}
              emptyLabel={t('analytics:report.noBreakdown')}
              variant="secondary"
            />
          </Panel>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-ui text-[11px] font-semibold uppercase tracking-wide text-charcoal-500">
          {t('analytics:sections.topLists')}
        </h3>
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title={t('analytics:top.customers')}>
            <TopTable
              head={
                <>
                  <th scope="col" className="py-2 pr-3 text-left font-semibold">
                    {t('analytics:top.name')}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    {t('analytics:top.orders')}
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    {t('analytics:top.booked')}
                  </th>
                </>
              }
              rows={top.customers.map((customer) => ({
                key: customer.customer_id ?? customer.name,
                cells: [
                  { content: customer.name },
                  { content: n(customer.orders), numeric: true },
                  { content: money(customer.booked_value), numeric: true },
                ],
              }))}
              emptyLabel={t('analytics:top.empty')}
            />
          </Panel>

          <Panel title={t('analytics:top.parties')}>
            <TopTable
              head={
                <>
                  <th scope="col" className="py-2 pr-3 text-left font-semibold">
                    {t('analytics:top.name')}
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    {t('analytics:top.balance')}
                  </th>
                </>
              }
              rows={top.parties.map((party) => ({
                key: party.party_id,
                cells: [
                  { content: party.name },
                  {
                    content: (
                      <span
                        className={cn(
                          'font-semibold',
                          party.balance >= 0
                            ? 'text-pine-700'
                            : 'text-danger-700',
                        )}
                      >
                        {money(party.balance)}
                      </span>
                    ),
                    numeric: true,
                  },
                ],
              }))}
              emptyLabel={t('analytics:top.empty')}
            />
          </Panel>

          <Panel title={t('analytics:top.employees')}>
            <TopTable
              head={
                <>
                  <th scope="col" className="py-2 pr-3 text-left font-semibold">
                    {t('analytics:top.name')}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    {t('analytics:top.advance')}
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    {t('analytics:top.salary')}
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    {t('analytics:top.total')}
                  </th>
                </>
              }
              rows={top.employees.map((employee) => ({
                key: employee.employee_id,
                cells: [
                  { content: employee.name },
                  { content: money(employee.advance), numeric: true },
                  { content: money(employee.salary), numeric: true },
                  {
                    content: (
                      <span className="font-semibold">
                        {money(employee.total)}
                      </span>
                    ),
                    numeric: true,
                  },
                ],
              }))}
              emptyLabel={t('analytics:top.empty')}
            />
          </Panel>

          <Panel title={t('analytics:top.categories')}>
            <BarList
              items={top.categories.map((point) => ({
                key: point.category,
                label: point.category,
                value: point.value,
                hint: n(point.count),
              }))}
              formatValue={money}
              emptyLabel={t('analytics:top.empty')}
            />
          </Panel>
        </div>
      </section>
    </div>
  )
}

interface TopCell {
  content: ReactNode
  numeric?: boolean
}

function TopTable({
  head,
  rows,
  emptyLabel,
}: {
  head: ReactNode
  rows: { key: string; cells: TopCell[] }[]
  emptyLabel: string
}) {
  if (rows.length === 0) return <EmptyNote>{emptyLabel}</EmptyNote>

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-ui text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wide text-charcoal-400">
            {head}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, index) => (
                <td
                  key={index}
                  className={cn(
                    'py-2 pr-3 text-charcoal last:pr-0',
                    cell.numeric ? 'text-right tabular-nums' : 'text-left',
                  )}
                >
                  {cell.content}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ReportSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-32" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  )
}
