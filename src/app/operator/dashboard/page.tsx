"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  PackageOpenIcon,
  PlusCircleIcon,
  RecycleIcon,
  ScaleIcon,
  TruckIcon,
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
import { useCurrentUser } from "@/hooks/use-current-user"
import { apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatDate, formatWeight } from "@/lib/format"
import { requestStatusMeta } from "@/lib/status"
import type { OperatorDashboardData } from "@/lib/types"

export default function OperatorDashboardPage() {
  const { user } = useCurrentUser()
  const [data, setData] = useState<OperatorDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<OperatorDashboardData>("/api/dashboard/operator")
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your operator dashboard."))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "there"

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operator dashboard"
        title={`Welcome back, ${firstName}`}
        description="Manage your assigned pickups from scheduling through collection, payment confirmation and recycling."
        actions={
          <>
            <Button render={<Link href="/operator/recycling" />} nativeButton={false} variant="outline" className="h-10 px-4">
              <RecycleIcon /> Recycling records
            </Button>
            <Button render={<Link href="/operator/requests" />} nativeButton={false} className="h-10 px-4">
              <ClipboardListIcon /> Assigned requests
            </Button>
          </>
        }
      />

      {loading && !data ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
          <TableSkeleton rows={4} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Dashboard unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Assigned requests"
              value={data.cards.totalAssignedRequests}
              hint={`${data.cards.newAssignedRequests} newly approved, awaiting schedule`}
              icon={ClipboardListIcon}
              tone="brand"
            />
            <StatCard
              label="Scheduled pickups"
              value={data.cards.scheduledPickups}
              hint="Confirmed and ready to collect"
              icon={CalendarClockIcon}
              tone="sky"
            />
            <StatCard
              label="Collected requests"
              value={data.cards.collectedRequests}
              hint="Weighed; awaiting fee confirmation, payment or recycling"
              icon={TruckIcon}
              tone="earth"
            />
            <StatCard
              label="Completed requests"
              value={data.cards.completedRequests}
              hint="Every category processed at a recycling center"
              icon={CheckCircle2Icon}
              tone="emerald"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="flex items-center gap-3 p-4 sm:p-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <ScaleIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Total waste collected</p>
                  <p className="truncate text-2xl font-semibold tracking-tight">
                    {formatWeight(data.cards.totalCollectedWaste)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="flex items-center gap-3 p-4 sm:p-5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                  <RecycleIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Pending collection</p>
                  <p className="truncate text-2xl font-semibold tracking-tight">
                    {data.cards.newAssignedRequests + data.cards.scheduledPickups}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Request status breakdown</CardTitle>
                <CardDescription>All requests currently assigned to you.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.statusDistribution.length === 0 ? (
                  <EmptyState
                    icon={ClipboardListIcon}
                    title="No assigned requests yet"
                    description="When an admin approves a customer request and assigns it to you, it will appear here."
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
                <CardTitle className="text-base">Waste by category</CardTitle>
                <CardDescription>Estimated weight across your assigned requests, in kilograms.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.categoryDistribution.length === 0 ? (
                  <EmptyState
                    icon={PackageOpenIcon}
                    title="No category data yet"
                    description="Category totals will appear once you have assigned requests."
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
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Collection activity</CardTitle>
              <CardDescription>Collections recorded over the last 6 months.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.monthlyCollections.every((point) => (point.collections ?? 0) === 0) ? (
                <EmptyState
                  icon={TruckIcon}
                  title="No collections recorded yet"
                  description="Once you record actual weights for a scheduled pickup, your monthly collection activity will appear here."
                  className="border-0 bg-transparent py-8"
                />
              ) : (
                <MonthlyBarChart
                  data={data.monthlyCollections}
                  series={[{ key: "collections", label: "Collections", color: "var(--chart-2)" }]}
                />
              )}
            </CardContent>
          </Card>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Recent assigned requests</h2>
                <p className="text-sm text-muted-foreground">Your latest five assigned pickups.</p>
              </div>
              <Button render={<Link href="/operator/requests" />} nativeButton={false} variant="ghost" size="sm">
                View all <ArrowRightIcon />
              </Button>
            </div>

            {data.recentRequests.length === 0 ? (
              <EmptyState
                icon={PackageOpenIcon}
                title="Nothing assigned yet"
                description="Approved customer requests assigned to you by an admin will show up here."
              />
            ) : (
              <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                <ul className="divide-y">
                  {data.recentRequests.map((request) => (
                    <li key={request.id}>
                      <Link
                        href={`/operator/requests/${request.id}`}
                        className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-semibold">{request.requestNumber}</span>
                            <RequestStatusBadge status={request.requestStatus} />
                            <PaymentStatusBadge status={request.paymentStatus} />
                          </div>
                          <p className="mt-1.5 truncate text-xs text-muted-foreground">
                            {request.customer?.name ?? "Customer"} · {request.area.areaName}, {request.area.city} ·{" "}
                            {formatDate(request.scheduledDate ?? request.preferredDate)}{" "}
                            {request.scheduledTimeSlot ?? request.preferredTimeSlot}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-4 text-right">
                          <div>
                            <p className="text-[0.7rem] text-muted-foreground">Weight</p>
                            <p className="text-sm font-semibold">
                              {formatWeight(request.actualWeight ?? request.estimatedWeight)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[0.7rem] text-muted-foreground">
                              {request.finalFee != null ? "Final fee" : "Est. fee"}
                            </p>
                            <p className="text-sm font-semibold">
                              {formatCurrency(request.finalFee ?? request.estimatedFee)}
                            </p>
                          </div>
                          <ArrowRightIcon className="size-4 text-muted-foreground" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <div className="flex items-start gap-2.5 rounded-2xl bg-brand-soft/70 p-4 text-xs leading-relaxed text-forest">
            <PlusCircleIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              Recycling records can only be created after the customer&apos;s payment is verified by
              the server. Open a paid request from your assigned list to record recyclable and
              non-recyclable weights for each category, then mark each record as processed so the
              request can be completed.
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
