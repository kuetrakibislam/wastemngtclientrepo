"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import type { RequestStatus } from "@/lib/constants"

export type ChartSeries = {
  key: string
  label: string
  color: string
}

/** Fixed, colour-blind-friendly palette per request status. */
export const STATUS_CHART_COLORS: Record<RequestStatus, string> = {
  REQUESTED: "#d99a2b",
  APPROVED: "#3b82c4",
  REJECTED: "#d9534f",
  SCHEDULED: "#6366c9",
  COLLECTED: "#2f9e9a",
  AWAITING_PAYMENT: "#e07a3f",
  PAID: "#2f9e63",
  COMPLETED: "#1f6f50",
  CANCELLED: "#9aa3a0",
}

export function MonthlyBarChart({
  data,
  series,
  stacked = false,
  className = "h-64 w-full",
}: {
  data: Array<Record<string, unknown>>
  series: ChartSeries[]
  stacked?: boolean
  className?: string
}) {
  const config: ChartConfig = Object.fromEntries(
    series.map((item) => [item.key, { label: item.label, color: item.color }])
  )

  return (
    <ChartContainer config={config} className={className}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={48} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
        {series.map((item) => (
          <Bar
            key={item.key}
            dataKey={item.key}
            name={item.key}
            fill={`var(--color-${item.key})`}
            radius={stacked ? [0, 0, 0, 0] : [6, 6, 0, 0]}
            stackId={stacked ? "stack" : undefined}
            maxBarSize={34}
          />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

export function HorizontalBarChart({
  data,
  dataKey = "value",
  nameKey = "name",
  label = "Value",
  color = "var(--chart-1)",
  className = "h-72 w-full",
  nameWidth = 124,
}: {
  data: Array<Record<string, unknown>>
  dataKey?: string
  nameKey?: string
  label?: string
  color?: string
  className?: string
  nameWidth?: number
}) {
  const config: ChartConfig = {
    [dataKey]: { label, color },
  }

  return (
    <ChartContainer config={config} className={className}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey={nameKey}
          tickLine={false}
          axisLine={false}
          width={nameWidth}
          interval={0}
        />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
        <Bar
          dataKey={dataKey}
          fill={`var(--color-${dataKey})`}
          radius={[0, 6, 6, 0]}
          maxBarSize={26}
        />
      </BarChart>
    </ChartContainer>
  )
}

export type DonutDatum = {
  name: string
  value: number
  color: string
}

export function DonutChart({
  data,
  centerLabel = "Total",
  className = "h-56 w-full",
}: {
  data: DonutDatum[]
  centerLabel?: string
  className?: string
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const visible = data.filter((item) => item.value > 0)

  const config: ChartConfig = Object.fromEntries(
    data.map((item) => [item.name, { label: item.name, color: item.color }])
  )

  return (
    <div className="space-y-3">
      <div className="relative">
        <ChartContainer config={config} className={className}>
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent nameKey="name" hideLabel indicator="dot" />}
            />
            <Pie
              data={visible}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              strokeWidth={2}
            >
              {visible.map((item) => (
                <Cell key={item.name} fill={item.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight">{total.toLocaleString()}</span>
          <span className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="grid gap-1.5 sm:grid-cols-2">
        {data.map((item) => (
          <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="truncate text-muted-foreground">{item.name}</span>
            </span>
            <span className="font-medium tabular-nums">
              {item.value.toLocaleString()}
              {total > 0 && (
                <span className="ml-1 text-muted-foreground">
                  ({Math.round((item.value / total) * 100)}%)
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
