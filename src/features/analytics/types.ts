export type AnalyticsPeriod =
  | 'today'
  | 'this_week'
  | 'this_month'
  | 'this_fiscal_year'

export type Granularity = 'auto' | 'day' | 'week' | 'month'

export const analyticsPeriods: AnalyticsPeriod[] = [
  'today',
  'this_week',
  'this_month',
  'this_fiscal_year',
]

export const granularities: Granularity[] = ['auto', 'day', 'week', 'month']

export interface DateRange {
  from_bs: string
  to_bs: string
  from_ad: string
  to_ad: string
  label: string
  fiscal_year: string
}

export interface OrderMetrics {
  created: number
  booked_value: number
  advances: number
  delivered: number
  delivered_value: number
  cancelled: number
  avg_order_value: number
}

export interface MoneyMetrics {
  cash_in: number
  cash_out: number
  net_cash_flow: number
  ledger_income: number
  ledger_expense: number
  transactions_count: number
}

export interface ReceivableMetrics {
  order_remaining: number
  party_receivable: number
  party_payable: number
}

export interface AttendanceMetrics {
  present: number
  half_day: number
  absent: number
  leave: number
  unmarked: number
  attendance_rate: number
  overtime_hours: number
}

export interface WorkforceMetrics {
  employees_active: number
  monthly_salary: number
  attendance: AttendanceMetrics
}

export interface TaskMetrics {
  pending: number
  in_progress: number
  done: number
  cancelled: number
  overdue: number
}

export interface Kpis {
  orders: OrderMetrics
  money: MoneyMetrics
  receivables: ReceivableMetrics
  workforce: WorkforceMetrics
  tasks: TaskMetrics
}

export interface Snapshot {
  active_orders: number
  due_today: number
  overdue_orders: number
  ready_orders: number
  tasks_overdue: number
}

export interface CashFlowPoint {
  bucket: string
  label: string
  cash_in: number
  cash_out: number
  net: number
}

export interface OrderSeriesPoint {
  bucket: string
  label: string
  count: number
  booked_value: number
  advances: number
}

export interface AttendanceSeriesPoint {
  bucket: string
  label: string
  present: number
  half_day: number
  absent: number
  leave: number
}

export interface TaskSeriesPoint {
  bucket: string
  label: string
  due: number
  pending: number
  in_progress: number
  done: number
  cancelled: number
}

export interface StatusPoint {
  status: string
  count: number
  value: number
}

export interface CategoryPoint {
  category: string
  count: number
  value: number
}

export interface DashboardCharts {
  cash_flow: CashFlowPoint[]
  orders_by_status: StatusPoint[]
  orders_by_category: CategoryPoint[]
}

export interface AnalyticsSeries {
  cash_flow: CashFlowPoint[]
  orders: OrderSeriesPoint[]
  attendance: AttendanceSeriesPoint[]
  tasks: TaskSeriesPoint[]
}

export interface TxKindPoint {
  kind: string
  count: number
  amount: number
}

export interface PaymentMethodPoint {
  payment_method: string | null
  count: number
  amount: number
}

export interface PriorityPoint {
  priority: string
  count: number
  value: number
}

export interface Breakdowns {
  by_tx_kind: TxKindPoint[]
  by_payment_method: PaymentMethodPoint[]
  by_order_status: StatusPoint[]
  by_category: CategoryPoint[]
  by_priority: PriorityPoint[]
}

export interface TopCustomer {
  customer_id: string | null
  name: string
  orders: number
  booked_value: number
}

export interface PartyBalance {
  party_id: string
  name: string
  balance: number
  receivable: number
  payable: number
}

export interface EmployeePayment {
  employee_id: string
  name: string
  advance: number
  salary: number
  total: number
}

export interface TopLists {
  customers: TopCustomer[]
  categories: CategoryPoint[]
  parties: PartyBalance[]
  employees: EmployeePayment[]
}

export interface DueOrderItem {
  id: string
  order_number: number
  title: string
  customer_name: string
  delivery_bs_date: string
  status: string
}

export interface OverdueTaskItem {
  id: string
  title: string
  due_bs_date: string
  priority: string
}

export interface RecentTransactionItem {
  id: string
  bs_date: string
  kind: string
  amount: number
  payment_method: string | null
  counterparty: string | null
}

export interface DashboardLists {
  orders_due: DueOrderItem[]
  tasks_overdue: OverdueTaskItem[]
  recent_transactions: RecentTransactionItem[]
  attendance_today: AttendanceMetrics
}

export interface ComparisonItem {
  current: number
  previous: number
  change_pct: number | null
}

export interface Comparison {
  cash_in: ComparisonItem
  cash_out: ComparisonItem
  net_cash_flow: ComparisonItem
  booked_value: ComparisonItem
  orders_created: ComparisonItem
  transactions_count: ComparisonItem
}

export interface DashboardData {
  period: string
  range: DateRange
  kpis: Kpis
  snapshot: Snapshot
  charts: DashboardCharts
  lists: DashboardLists
}

export interface AnalyticsData {
  range: DateRange
  granularity: string
  kpis: Kpis
  series: AnalyticsSeries
  breakdowns: Breakdowns
  top: TopLists
  comparison: Comparison | null
}

export interface AnalyticsFilters {
  from_bs: string
  to_bs: string
  granularity: Granularity
  compare: boolean
}
