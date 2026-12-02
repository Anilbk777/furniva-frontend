import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Card } from 'src/components/ui/Card'
import { ProgressBar } from 'src/components/ui/ProgressBar'
import { cn } from 'src/lib/cn'
import { formatNumber } from 'src/lib/format'

export interface PanelProps {
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <div className="flex items-start justify-between gap-3 p-5 pb-3">
        <div className="min-w-0">
          <h2 className="font-heading text-base font-bold text-charcoal">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-charcoal-500">{subtitle}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn('min-w-0 flex-1 px-5 pb-5', bodyClassName)}>
        {children}
      </div>
    </Card>
  )
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="py-8 text-center font-ui text-sm text-charcoal-500">
      {children}
    </p>
  )
}

// ------------------------------------------------------------------- bar list
export interface BarListItem {
  key: string
  label: string
  value: number
  hint?: string
}

export interface BarListProps {
  items: BarListItem[]
  formatValue: (value: number) => string
  emptyLabel: string
  variant?: 'primary' | 'secondary' | 'tertiary'
}

export function BarList({
  items,
  formatValue,
  emptyLabel,
  variant = 'primary',
}: BarListProps) {
  if (items.length === 0) return <EmptyNote>{emptyLabel}</EmptyNote>

  const max = Math.max(1, ...items.map((item) => Math.abs(item.value)))

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-ui text-sm text-charcoal">
              {item.label}
            </span>
            <span className="flex shrink-0 items-baseline gap-1.5">
              {item.hint ? (
                <span className="font-ui text-xs text-charcoal-400">
                  {item.hint}
                </span>
              ) : null}
              <span className="font-ui text-sm font-semibold text-charcoal tabular-nums">
                {formatValue(item.value)}
              </span>
            </span>
          </div>
          <ProgressBar
            value={(Math.abs(item.value) / max) * 100}
            label={item.label}
            variant={variant}
          />
        </li>
      ))}
    </ul>
  )
}

// ---------------------------------------------------------------- bar charts
export interface ChartSeries {
  key: string
  label: string
  barClass: string
}

export interface ChartPoint {
  key: string
  label: string
  title: string
  values: Record<string, number>
}

export interface BarChartProps {
  series: ChartSeries[]
  points: ChartPoint[]
  formatValue: (value: number) => string
  emptyLabel: string
  mode?: 'grouped' | 'stacked'
}

export function BarChart({
  series,
  points,
  formatValue,
  emptyLabel,
  mode = 'grouped',
}: BarChartProps) {
  const totalOf = (point: ChartPoint): number =>
    series.reduce((sum, item) => sum + Math.max(point.values[item.key] ?? 0, 0), 0)
  const peakOf = (point: ChartPoint): number =>
    Math.max(...series.map((item) => Math.max(point.values[item.key] ?? 0, 0)))

  const max = Math.max(
    1,
    ...points.map((point) =>
      mode === 'stacked' ? totalOf(point) : peakOf(point),
    ),
  )
  const hasValues = points.some((point) => totalOf(point) > 0)
  const step = Math.max(1, Math.ceil(points.length / 6))

  if (points.length === 0 || !hasValues) {
    return <EmptyNote>{emptyLabel}</EmptyNote>
  }

  return (
    <div className="flex flex-col gap-2">
      {series.length > 1 ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {series.map((item) => (
            <span
              key={item.key}
              className="flex items-center gap-1.5 font-ui text-xs text-charcoal-500"
            >
              <span
                aria-hidden="true"
                className={cn('size-2.5 rounded-[2px]', item.barClass)}
              />
              {item.label}
            </span>
          ))}
        </div>
      ) : null}

      <div className="overflow-x-auto pb-1">
        <div style={{ minWidth: `${Math.max(points.length * 18, 240)}px` }}>
          <div className="flex h-40 items-end gap-[3px] border-b border-line">
            {points.map((point) => {
              const tooltip = [
                point.title,
                ...series
                  .filter((item) => (point.values[item.key] ?? 0) > 0)
                  .map(
                    (item) =>
                      `${item.label}: ${formatValue(point.values[item.key] ?? 0)}`,
                  ),
              ].join('\n')

              return (
                <div
                  key={point.key}
                  title={tooltip}
                  className={cn(
                    'min-w-0 max-w-14 flex-1',
                    mode === 'stacked'
                      ? 'flex h-full flex-col justify-end'
                      : 'flex h-full items-end justify-center gap-[2px]',
                  )}
                >
                  {series.map((item) => {
                    const value = Math.max(point.values[item.key] ?? 0, 0)
                    return (
                      <div
                        key={item.key}
                        className={cn(
                          'rounded-t-[2px] transition-[height]',
                          item.barClass,
                          mode === 'stacked' ? 'w-full' : 'min-w-[2px] flex-1',
                        )}
                        style={{ height: `${(value / max) * 100}%` }}
                      />
                    )
                  })}
                </div>
              )
            })}
          </div>

          <div className="mt-1.5 flex gap-[3px]">
            {points.map((point, index) => (
              <span
                key={point.key}
                className="min-w-0 max-w-14 flex-1 text-center font-ui text-[10px] leading-tight whitespace-nowrap text-charcoal-400"
              >
                {index % step === 0 || index === points.length - 1
                  ? point.label
                  : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ delta hint
export interface DeltaHintProps {
  changePct: number | null
}

export function DeltaHint({ changePct }: DeltaHintProps) {
  const { t, i18n } = useTranslation('analytics')
  const language = i18n.resolvedLanguage === 'ne' ? 'ne' : 'en'

  if (changePct === null) {
    return <span className="font-semibold text-pine-700">{t('report.changeNew')}</span>
  }

  const rounded = Math.round(changePct * 100) / 100
  const Icon = rounded > 0 ? ArrowUpRight : rounded < 0 ? ArrowDownRight : null

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 font-semibold',
        rounded > 0
          ? 'text-pine-700'
          : rounded < 0
            ? 'text-danger-700'
            : 'text-charcoal-500',
      )}
    >
      {Icon ? <Icon aria-hidden="true" className="size-3 shrink-0" /> : null}
      {t('report.delta', {
        value: formatNumber(Math.abs(rounded), language, 1),
      })}
    </span>
  )
}

// ---------------------------------------------------------------- KPI grid row
export interface MiniStatProps {
  label: string
  value: ReactNode
  hint?: ReactNode
}

export function MiniStat({ label, value, hint }: MiniStatProps) {
  return (
    <div className="rounded-sm bg-canvas-alt p-3">
      <span className="block truncate font-ui text-[11px] font-semibold uppercase tracking-wide text-charcoal-500">
        {label}
      </span>
      <span className="mt-1 block font-heading text-lg font-bold text-charcoal tabular-nums">
        {value}
      </span>
      {hint ? (
        <span className="mt-0.5 block font-ui text-xs text-charcoal-500">
          {hint}
        </span>
      ) : null}
    </div>
  )
}
