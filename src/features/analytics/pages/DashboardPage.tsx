import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote,
  CalendarCheck,
  ChartColumnIncreasing,
  CircleAlert,
  CircleCheck,
  CircleDollarSign,
  ClipboardList,
  ListChecks,
  Receipt,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert } from 'src/components/ui/Alert'
import { Button } from 'src/components/ui/Button'
import { buttonVariants } from 'src/components/ui/buttonVariants'
import { ProgressBar } from 'src/components/ui/ProgressBar'
import { Skeleton } from 'src/components/ui/Skeleton'
import { StatCard } from 'src/components/ui/StatCard'
import {
  BarChart,
  BarList,
  EmptyNote,
  MiniStat,
  Panel,
  type ChartPoint,
  type ChartSeries,
} from 'src/features/analytics/components/ChartBits'
import {
  bucketAxisLabel,
  bucketTitle,
  orderStatusLabel,
  taskPriorityLabel,
  txDirection,
  txKindLabel,
  paymentMethodLabel,
} from 'src/features/analytics/labels'
import { useDashboard } from 'src/features/analytics/hooks/useDashboard'
import {
  analyticsPeriods,
  type AnalyticsPeriod,
  type DashboardData,
} from 'src/features/analytics/types'
import { cn } from 'src/lib/cn'
import { formatMoney, formatNumber } from 'src/lib/format'
import { translate } from 'src/lib/i18n'
import { orderDetail, paths, taskDetail } from 'src/lib/paths'

export function DashboardPage() {
  const { t, i18n } = useTranslation(['analytics', 'orders', 'tasks', 'common'])
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'
  const [period, setPeriod] = useState<AnalyticsPeriod>('today')
  const { data, isLoading, isError, isFetching, refetch } = useDashboard(period)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-bold text-charcoal sm:text-2xl">
            {t('analytics:dashboardTitle')}
          </h2>
          <p className="mt-1 text-sm text-charcoal-500">
            {t('analytics:dashboardSubtitle')}
          </p>
          {data ? (
            <p className="mt-1 font-ui text-xs text-charcoal-400">
              {t('analytics:rangeText', {
                label: data.range.label,
                fiscal: data.range.fiscal_year,
              })}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div
            role="group"
            aria-label={t('analytics:periodLabel')}
            className="grid grid-cols-2 gap-0.5 rounded-sm border border-line bg-card-alt p-0.5 sm:inline-flex sm:w-auto"
          >
            {analyticsPeriods.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={period === value}
                onClick={() => setPeriod(value)}
                className={cn(
                  'min-h-11 rounded-[3px] px-3 font-ui text-xs font-semibold transition-colors',
                  period === value
                    ? 'bg-primary text-white'
                    : 'text-charcoal hover:bg-charcoal-100',
                )}
              >
                {translate(t, `analytics.periods.${value}`)}
              </button>
            ))}
          </div>
          <Link
            to={paths.analytics}
            className={cn(
              buttonVariants({ variant: 'outlined', size: 'sm' }),
              'w-full sm:w-auto',
            )}
          >
            <ChartColumnIncreasing aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">{t('analytics:openReport')}</span>
          </Link>
        </div>
      </div>

      {isError ? (
        <Alert
          variant="error"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <span>{t('analytics:dashboardError')}</span>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            <RefreshCw aria-hidden="true" className="size-4" />
            {t('analytics:retry')}
          </Button>
        </Alert>
      ) : null}

      {isLoading ? <DashboardSkeleton /> : null}

      {!isLoading && !isError && data ? (
        <DashboardBody data={data} language={language} dimmed={isFetching} />
      ) : null}
    </div>
  )
}

function DashboardBody({
  data,
  language,
  dimmed,
}: {
  data: DashboardData
  language: 'en' | 'ne'
  dimmed: boolean
}) {
  const { t } = useTranslation(['analytics', 'orders', 'tasks', 'common'])
  const n = (value: number) => formatNumber(value, language, 0)
  const money = (value: number) => formatMoney(value, language)
  const percent = (value: number) => `${formatNumber(value, language, 1)}%`

  const { kpis, snapshot, charts, lists } = data
  const { orders, money: moneyKpis, receivables, workforce, tasks } = kpis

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

  const cashPoints: ChartPoint[] = charts.cash_flow.map((point) => ({
    key: point.bucket,
    label: bucketAxisLabel(t, point.bucket),
    title: bucketTitle(t, language, point.bucket),
    values: { cash_in: point.cash_in, cash_out: point.cash_out },
  }))

  const statusItems = charts.orders_by_status.map((point) => ({
    key: point.status,
    label: orderStatusLabel(t, point.status),
    value: point.count,
    hint: money(point.value),
  }))

  const categoryItems = charts.orders_by_category.map((point) => ({
    key: point.category,
    label: point.category,
    value: point.value,
    hint: n(point.count),
  }))

  const attendance = lists.attendance_today
  const NetIcon = moneyKpis.net_cash_flow >= 0 ? TrendingUp : TrendingDown

  return (
    <div
      className={cn(
        'flex flex-col gap-6 transition-opacity',
        dimmed ? 'opacity-70' : '',
      )}
    >
      <section className="flex flex-col gap-3">
        <SectionHeading title={t('analytics:sections.workload')} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          <StatCard
            label={t('analytics:snapshot.activeOrders')}
            value={n(snapshot.active_orders)}
            icon={<ClipboardList aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:snapshot.dueToday')}
            value={n(snapshot.due_today)}
            icon={<CalendarCheck aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:snapshot.overdueOrders')}
            value={n(snapshot.overdue_orders)}
            icon={<CircleAlert aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:snapshot.readyOrders')}
            value={n(snapshot.ready_orders)}
            icon={<CircleCheck aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:snapshot.tasksOverdue')}
            value={n(snapshot.tasks_overdue)}
            icon={<ListChecks aria-hidden="true" className="size-4" />}
            className="col-span-2 md:col-span-1"
          />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading title={t('analytics:sections.money')} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            label={t('analytics:kpis.cashIn')}
            value={money(moneyKpis.cash_in)}
            hint={t('analytics:hints.transactionsCount', {
              count: moneyKpis.transactions_count,
            })}
            icon={<Banknote aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:kpis.cashOut')}
            value={money(moneyKpis.cash_out)}
            icon={<Wallet aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:kpis.netCashFlow')}
            value={money(moneyKpis.net_cash_flow)}
            hint={t('analytics:hints.netCashFlow')}
            icon={<NetIcon aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:kpis.bookedValue')}
            value={money(orders.booked_value)}
            hint={t('analytics:hints.ordersCount', { count: orders.created })}
            icon={<Receipt aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:kpis.ordersCreated')}
            value={n(orders.created)}
            hint={t('analytics:hints.avgOrder', {
              amount: money(orders.avg_order_value),
            })}
            icon={<ClipboardList aria-hidden="true" className="size-4" />}
          />
          <StatCard
            label={t('analytics:kpis.advances')}
            value={money(orders.advances)}
            icon={<Banknote aria-hidden="true" className="size-4" />}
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
      </section>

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

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t('analytics:sections.ordersByStatus')}
          subtitle={t('analytics:subtitles.ordersByStatus')}
        >
          <BarList
            items={statusItems}
            formatValue={n}
            emptyLabel={t('analytics:report.noBreakdown')}
          />
        </Panel>
        <Panel
          title={t('analytics:sections.ordersByCategory')}
          subtitle={t('analytics:subtitles.ordersByCategory')}
        >
          <BarList
            items={categoryItems}
            formatValue={money}
            emptyLabel={t('analytics:report.noBreakdown')}
            variant="secondary"
          />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t('analytics:sections.upcomingDeliveries')}
          action={
            <Link
              to={paths.orders}
              className="font-ui text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t('analytics:lists.allOrders')}
            </Link>
          }
        >
          {lists.orders_due.length === 0 ? (
            <EmptyNote>{t('analytics:lists.noDueOrders')}</EmptyNote>
          ) : (
            <ul className="divide-y divide-line">
              {lists.orders_due.map((order) => (
                <li key={order.id}>
                  <Link
                    to={orderDetail(order.id)}
                    className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:text-primary first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-ui text-sm font-semibold text-charcoal">
                        {t('analytics:lists.orderNumber', {
                          number: order.order_number,
                        })}{' '}
                        · {order.title}
                      </span>
                      <span className="mt-0.5 block truncate font-ui text-xs text-charcoal-500">
                        {order.customer_name} · {order.delivery_bs_date}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-pill bg-canvas-alt px-2 py-0.5 font-ui text-[11px] font-semibold text-charcoal-500">
                      {orderStatusLabel(t, order.status)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={t('analytics:sections.overdueTasks')}
          action={
            <Link
              to={paths.tasks}
              className="font-ui text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t('analytics:lists.allTasks')}
            </Link>
          }
        >
          {lists.tasks_overdue.length === 0 ? (
            <EmptyNote>{t('analytics:lists.noOverdueTasks')}</EmptyNote>
          ) : (
            <ul className="divide-y divide-line">
              {lists.tasks_overdue.map((task) => (
                <li key={task.id}>
                  <Link
                    to={taskDetail(task.id)}
                    className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:text-primary first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-ui text-sm font-semibold text-charcoal">
                        {task.title}
                      </span>
                      <span className="mt-0.5 block font-ui text-xs text-charcoal-500">
                        {task.due_bs_date}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-pill bg-danger-50 px-2 py-0.5 font-ui text-[11px] font-semibold text-danger-700">
                      {taskPriorityLabel(t, task.priority)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={t('analytics:sections.recentTransactions')}
          subtitle={t('analytics:subtitles.recentTransactions')}
        >
          {lists.recent_transactions.length === 0 ? (
            <EmptyNote>{t('analytics:lists.noTransactions')}</EmptyNote>
          ) : (
            <ul className="divide-y divide-line">
              {lists.recent_transactions.map((transaction) => {
                const direction = txDirection(transaction.kind)
                return (
                  <li
                    key={transaction.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-ui text-sm font-semibold text-charcoal">
                        {txKindLabel(t, transaction.kind)}
                        {transaction.counterparty
                          ? ` · ${transaction.counterparty}`
                          : ''}
                      </span>
                      <span className="mt-0.5 block truncate font-ui text-xs text-charcoal-500">
                        {transaction.bs_date} ·{' '}
                        {paymentMethodLabel(t, transaction.payment_method)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 font-ui text-sm font-semibold tabular-nums',
                        direction === 'in'
                          ? 'text-pine-700'
                          : direction === 'out'
                            ? 'text-danger-700'
                            : 'text-charcoal',
                      )}
                    >
                      {direction === 'in' ? '+' : direction === 'out' ? '−' : ''}
                      {money(transaction.amount)}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <Panel title={t('analytics:sections.attendanceToday')}>
          <div className="grid grid-cols-2 gap-2">
            <MiniStat
              label={t('analytics:attendance.present')}
              value={n(attendance.present)}
            />
            <MiniStat
              label={t('analytics:attendance.halfDay')}
              value={n(attendance.half_day)}
            />
            <MiniStat
              label={t('analytics:attendance.absent')}
              value={n(attendance.absent)}
            />
            <MiniStat
              label={t('analytics:attendance.leave')}
              value={n(attendance.leave)}
            />
          </div>

          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 font-ui text-sm">
              <span className="text-charcoal-500">
                {t('analytics:attendance.rate')}
              </span>
              <span className="font-semibold text-charcoal tabular-nums">
                {percent(attendance.attendance_rate)}
              </span>
            </div>
            <ProgressBar
              value={attendance.attendance_rate}
              label={t('analytics:attendance.rate')}
            />
          </div>

          <p className="mt-3 border-t border-line pt-3 font-ui text-xs text-charcoal-500">
            {t('analytics:attendance.unmarked')}:{' '}
            <span className="font-semibold text-charcoal">
              {n(attendance.unmarked)}
            </span>{' '}
            · {t('analytics:attendance.overtime')}:{' '}
            <span className="font-semibold text-charcoal">
              {n(attendance.overtime_hours)}{' '}
              {t('analytics:attendance.hours')}
            </span>
          </p>
          <p className="mt-1 font-ui text-xs text-charcoal-500">
            {t('analytics:hints.employees', { count: workforce.employees_active })}{' '}
            · {t('analytics:kpis.tasksOpen')}:{' '}
            <span className="font-semibold text-charcoal">
              {n(tasks.pending + tasks.in_progress)}
            </span>
          </p>
        </Panel>
      </div>
    </div>
  )
}

function SectionHeading({ title }: { title: string }) {
  return (
    <h3 className="font-ui text-[11px] font-semibold uppercase tracking-wide text-charcoal-500">
      {title}
    </h3>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-64" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
    </div>
  )
}
