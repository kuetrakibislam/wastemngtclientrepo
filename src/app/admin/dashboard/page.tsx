"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  Building2Icon,
  CheckCircle2Icon,
  ClipboardListIcon,
  ClockIcon,
  DollarSignIcon,
  LeafIcon,
  MapPinnedIcon,
  PackageOpenIcon,
  RecycleIcon,
  ScaleIcon,
  ScrollTextIcon,
  TruckIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"

import {
  DonutChart,
  HorizontalBarChart,
  MonthlyBarChart,
  STATUS_CHART_COLORS,
} from "@/components/dashboard/charts"
import {
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { PaymentStatusBadge, RequestStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatDate, formatNumber, formatWeight } from "@/lib/format"
import { requestStatusMeta } from "@/lib/status"
import type { AdminDashboardData } from "@/lib/types"

const RECYCLED_COLORS = ["#1f6f50", "#b08968"]

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<AdminDashboardData>("/api/dashboard/admin")
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load the admin dashboard."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Platform overview"
        description="Live operational analytics across customers, operators, collection requests, payments and recycling."
        actions={
          <>
            <Button render={<Link href="/admin/requests" />} nativeButton={false} variant="outline" className="h-10 px-4">
              <ScrollTextIcon /> All requests
            </Button>
            <Button render={<Link href="/admin/requests?status=REQUESTED" />} nativeButton={false} className="h-10 px-4">
              <ClockIcon /> Review pending
            </Button>
          </>
        }
      />

      {loading && !data ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <StatCardsSkeleton count={4} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
          <TableSkeleton rows={5} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Dashboard unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data ? (
        <>
          {/* Primary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total requests"
              value={formatNumber(data.cards.totalCollectionRequests)}
              hint={`${data.cards.pendingRequests} awaiting review or scheduling`}
              icon={ClipboardListIcon}
              tone="brand"
            />
            <StatCard
              label="Revenue (verified)"
              value={formatCurrency(data.cards.totalRevenue)}
              hint={`${data.cards.totalPayments} verified payment${data.cards.totalPayments === 1 ? "" : "s"}`}
              icon={DollarSignIcon}
              tone="emerald"
            />
            <StatCard
              label="Waste collected"
              value={formatWeight(data.cards.totalWasteCollected)}
              hint={`${data.cards.completedRequests} completed request${data.cards.completedRequests === 1 ? "" : "s"}`}
              icon={ScaleIcon}
              tone="earth"
            />
            <StatCard
              label="Waste recycled"
              value={formatWeight(data.cards.totalRecycledWaste)}
              hint={`${formatWeight(data.cards.totalNonRecyclableWaste)} non-recyclable processed`}
              icon={RecycleIcon}
              tone="brand"
            />
          </div>

          {/* Secondary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Customers"
              value={formatNumber(data.cards.totalCustomers)}
              hint="Registered customer accounts"
              icon={UsersIcon}
              tone="sky"
            />
            <StatCard
              label="Operators"
              value={formatNumber(data.cards.totalOperators)}
              hint="Field operators managed by admins"
              icon={TruckIcon}
              tone="forest"
            />
            <StatCard
              label="Scheduled pickups"
              value={formatNumber(data.cards.scheduledPickups)}
              hint="Confirmed pickups awaiting collection"
              icon={ClockIcon}
              tone="sky"
            />
            <StatCard
              label="Pending requests"
              value={formatNumber(data.cards.pendingRequests)}
              hint="Needs admin review, scheduling or collection"
              icon={PackageOpenIcon}
              tone={data.cards.pendingRequests > 0 ? "amber" : "brand"}
            />
          </div>

          {/* Activity charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Monthly requests</CardTitle>
                <CardDescription>Collection requests created over the last 6 months.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.monthlyRequests.every((point) => (point.requests ?? 0) === 0) ? (
                  <EmptyState
                    icon={ClipboardListIcon}
                    title="No requests in this period"
                    description="Monthly request volume will appear as customers submit pickups."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <MonthlyBarChart
                    data={data.monthlyRequests}
                    series={[{ key: "requests", label: "Requests", color: "var(--chart-1)" }]}
                  />
                )}
              </CardContent>
            </Card>

            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Monthly verified revenue</CardTitle>
                <CardDescription>Payments verified by the server, grouped by month (USD).</CardDescription>
              </CardHeader>
              <CardContent>
                {data.monthlyRevenue.every((point) => (point.revenue ?? 0) === 0) ? (
                  <EmptyState
                    icon={WalletIcon}
                    title="No verified revenue yet"
                    description="Revenue is counted only from server-verified Stripe payments."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <MonthlyBarChart
                    data={data.monthlyRevenue}
                    series={[{ key: "revenue", label: "Revenue (USD)", color: "var(--chart-2)" }]}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Distribution charts */}
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Request statuses</CardTitle>
                <CardDescription>All requests by current workflow state.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.statusDistribution.length === 0 ? (
                  <EmptyState
                    icon={ClipboardListIcon}
                    title="No requests yet"
                    description="Status distribution appears once customers create requests."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <DonutChart
                    centerLabel="Requests"
                    data={data.statusDistribution.map((entry) => ({
                      name: requestStatusMeta[entry.status]?.label ?? entry.status,
                      value: entry.count,
                      color: STATUS_CHART_COLORS[entry.status] ?? "#9aa3a0",
                    }))}
                  />
                )}
              </CardContent>
            </Card>

            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Recycled vs non-recycled</CardTitle>
                <CardDescription>Processed recycling weight across all centers.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.recycledVsNonRecycled.every((entry) => entry.weight === 0) ? (
                  <EmptyState
                    icon={LeafIcon}
                    title="No processed recycling yet"
                    description="Once operators mark recycling records as processed, the outcome split appears here."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <DonutChart
                    centerLabel="Processed kg"
                    data={data.recycledVsNonRecycled.map((entry, index) => ({
                      name: entry.name,
                      value: entry.weight,
                      color: RECYCLED_COLORS[index % RECYCLED_COLORS.length],
                    }))}
                  />
                )}
              </CardContent>
            </Card>

            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Waste by category</CardTitle>
                <CardDescription>Estimated collected weight per category (kg).</CardDescription>
              </CardHeader>
              <CardContent>
                {data.categoryDistribution.length === 0 ? (
                  <EmptyState
                    icon={PackageOpenIcon}
                    title="No category data yet"
                    description="Category totals appear once requests are submitted."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <HorizontalBarChart
                    data={data.categoryDistribution.map((entry) => ({
                      name: entry.category,
                      weight: entry.weight,
                    }))}
                    dataKey="weight"
                    nameKey="name"
                    label="Weight (kg)"
                    color="var(--chart-1)"
                    className="h-64 w-full"
                    nameWidth={96}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          {/* Area & center performance */}
          <div className="grid gap-5 xl:grid-cols-2">
            <Card className="ring-border">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <MapPinnedIcon className="size-4.5 text-primary" /> Service area performance
                    </CardTitle>
                    <CardDescription>Requests, collected weight and revenue per area.</CardDescription>
                  </div>
                  <Button render={<Link href="/admin/areas" />} nativeButton={false} variant="ghost" size="sm">
                    Manage
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                {data.areaStats.length === 0 ? (
                  <div className="px-6 pb-6">
                    <EmptyState
                      icon={MapPinnedIcon}
                      title="No area statistics yet"
                      description="Service area stats appear when requests are created."
                      className="border-0 bg-transparent py-6"
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-6">Area</TableHead>
                          <TableHead className="text-right">Requests</TableHead>
                          <TableHead className="text-right">Completed</TableHead>
                          <TableHead className="text-right">Weight</TableHead>
                          <TableHead className="pr-6 text-right">Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.areaStats.map((area) => (
                          <TableRow key={`${area.areaName}-${area.city}`}>
                            <TableCell className="pl-6">
                              <p className="text-sm font-medium">{area.areaName}</p>
                              <p className="text-xs text-muted-foreground">{area.city}</p>
                            </TableCell>
                            <TableCell className="text-right text-sm tabular-nums">{area.requests}</TableCell>
                            <TableCell className="text-right text-sm tabular-nums">{area.completed}</TableCell>
                            <TableCell className="text-right text-sm tabular-nums">
                              {formatWeight(area.totalWeight)}
                            </TableCell>
                            <TableCell className="pr-6 text-right text-sm font-medium tabular-nums">
                              {formatCurrency(area.revenue)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="ring-border">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Building2Icon className="size-4.5 text-primary" /> Recycling center performance
                    </CardTitle>
                    <CardDescription>Processed volume and weight handled per center.</CardDescription>
                  </div>
                  <Button render={<Link href="/admin/centers" />} nativeButton={false} variant="ghost" size="sm">
                    Manage
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                {data.recyclingCenterPerformance.length === 0 ? (
                  <div className="px-6 pb-6">
                    <EmptyState
                      icon={Building2Icon}
                      title="No center activity yet"
                      description="Recycling center performance appears once records are processed."
                      className="border-0 bg-transparent py-6"
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-6">Center</TableHead>
                          <TableHead className="text-right">Records</TableHead>
                          <TableHead className="text-right">Processed</TableHead>
                          <TableHead className="text-right">Recyclable</TableHead>
                          <TableHead className="pr-6 text-right">Non-recyclable</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.recyclingCenterPerformance.map((center) => (
                          <TableRow key={center.centerId}>
                            <TableCell className="pl-6">
                              <p className="text-sm font-medium">{center.name}</p>
                              <p className="text-xs text-muted-foreground">{center.location}</p>
                            </TableCell>
                            <TableCell className="text-right text-sm tabular-nums">{center.records}</TableCell>
                            <TableCell className="text-right text-sm tabular-nums">{center.processedRecords}</TableCell>
                            <TableCell className="text-right text-sm font-medium text-emerald-700 tabular-nums dark:text-emerald-300">
                              {formatWeight(center.recyclableWeight)}
                            </TableCell>
                            <TableCell className="pr-6 text-right text-sm font-medium text-earth tabular-nums">
                              {formatWeight(center.nonRecyclableWeight)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Category recycling stats */}
          <Card className="ring-border">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <RecycleIcon className="size-4.5 text-primary" /> Recycling performance by category
                  </CardTitle>
                  <CardDescription>
                    Recorded recycling records, actual weight and the recyclable / non-recyclable split.
                  </CardDescription>
                </div>
                <Button render={<Link href="/admin/categories" />} nativeButton={false} variant="ghost" size="sm">
                  Manage categories
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {data.categoryRecyclingStats.length === 0 ? (
                <div className="px-6 pb-6">
                  <EmptyState
                    icon={RecycleIcon}
                    title="No recycling statistics yet"
                    description="Category recycling performance appears after operators record and process recycling."
                    className="border-0 bg-transparent py-6"
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Category</TableHead>
                        <TableHead className="text-right">Records</TableHead>
                        <TableHead className="text-right">Actual weight</TableHead>
                        <TableHead className="text-right">Recyclable</TableHead>
                        <TableHead className="text-right">Non-recyclable</TableHead>
                        <TableHead className="pr-6 text-right">Recycling rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.categoryRecyclingStats.map((row) => {
                        const rate =
                          row.actualWeight > 0
                            ? Math.round((row.recyclableWeight / row.actualWeight) * 100)
                            : 0
                        return (
                          <TableRow key={row.category}>
                            <TableCell className="pl-6 text-sm font-medium">{row.category}</TableCell>
                            <TableCell className="text-right text-sm tabular-nums">{row.records}</TableCell>
                            <TableCell className="text-right text-sm tabular-nums">
                              {formatWeight(row.actualWeight)}
                            </TableCell>
                            <TableCell className="text-right text-sm font-medium text-emerald-700 tabular-nums dark:text-emerald-300">
                              {formatWeight(row.recyclableWeight)}
                            </TableCell>
                            <TableCell className="text-right text-sm font-medium text-earth tabular-nums">
                              {formatWeight(row.nonRecyclableWeight)}
                            </TableCell>
                            <TableCell className="pr-6 text-right">
                              <div className="ml-auto flex w-32 items-center gap-2">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                  <div
                                    className="h-full rounded-full bg-primary"
                                    style={{ width: `${rate}%` }}
                                  />
                                </div>
                                <span className="w-9 text-right text-xs font-semibold tabular-nums">{rate}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent requests */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Recent requests</h2>
                <p className="text-sm text-muted-foreground">The latest pickup requests across the platform.</p>
              </div>
              <Button render={<Link href="/admin/requests" />} nativeButton={false} variant="ghost" size="sm">
                View all <ArrowRightIcon />
              </Button>
            </div>

            {data.recentRequests.length === 0 ? (
              <EmptyState
                icon={PackageOpenIcon}
                title="No collection requests yet"
                description="Customer pickup requests will appear here as soon as they are submitted."
              />
            ) : (
              <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Area</TableHead>
                        <TableHead>Pickup date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead className="text-right">Fee</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.recentRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-mono text-xs font-semibold sm:text-sm">
                            {request.requestNumber}
                          </TableCell>
                          <TableCell className="text-sm">{request.customer?.name ?? "—"}</TableCell>
                          <TableCell className="text-sm">
                            {request.area.areaName}
                            <span className="text-muted-foreground">, {request.area.city}</span>
                          </TableCell>
                          <TableCell className="text-xs whitespace-nowrap">
                            {formatDate(request.scheduledDate ?? request.preferredDate)}
                          </TableCell>
                          <TableCell>
                            <RequestStatusBadge status={request.requestStatus} />
                          </TableCell>
                          <TableCell>
                            <PaymentStatusBadge status={request.paymentStatus} />
                          </TableCell>
                          <TableCell className="text-right text-sm font-medium tabular-nums">
                            {formatCurrency(request.finalFee ?? request.estimatedFee)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              render={<Link href={`/admin/requests/${request.id}`} />}
                              nativeButton={false}
                              variant="outline"
                              size="sm"
                            >
                              Open
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </section>

          <div className="flex items-start gap-2.5 rounded-2xl bg-brand-soft/70 p-4 text-xs leading-relaxed text-forest">
            <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              Revenue only includes Stripe Checkout sessions verified on the server. Requests flow
              through Requested → Approved → Scheduled → Collected → Awaiting payment → Paid →
              Completed, and recycling can only start after a verified payment.
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
