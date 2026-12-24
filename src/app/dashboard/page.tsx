"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  ClipboardListIcon,
  CreditCardIcon,
  LeafIcon,
  PackageOpenIcon,
  PlusCircleIcon,
  RecycleIcon,
  ScaleIcon,
  Trash2Icon,
  WalletIcon,
} from "lucide-react"

import { DonutChart, MonthlyBarChart } from "@/components/dashboard/charts"
import { CustomerRequestCard } from "@/components/dashboard/request-card"
import {
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  StatCardsSkeleton,
  TableSkeleton,
} from "@/components/shared/dashboard-ui"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUser } from "@/hooks/use-current-user"
import { apiFetch, errorMessage } from "@/lib/api"
import { formatCurrency, formatWeight } from "@/lib/format"
import { statusLabel } from "@/lib/status"
import type { CustomerDashboardData } from "@/lib/types"

export default function CustomerDashboardPage() {
  const { user } = useCurrentUser()
  const [data, setData] = useState<CustomerDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch<CustomerDashboardData>("/api/dashboard/customer")
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load your dashboard."))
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
        eyebrow="Customer dashboard"
        title={`Welcome back, ${firstName}`}
        description="Track your pickups from request to verified payment and processed recycling."
        actions={
          <>
            <Button render={<Link href="/dashboard/requests" />} nativeButton={false} variant="outline" className="h-10 px-4">
              <ClipboardListIcon /> My requests
            </Button>
            <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false} className="h-10 px-4">
              <PlusCircleIcon /> Request a pickup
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
          <TableSkeleton rows={3} />
        </div>
      ) : error && !data ? (
        <ErrorState
          title="Dashboard unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      ) : data ? (
        <>
          {data.cards.awaitingPayment > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl bg-orange-500/10 p-4 ring-1 ring-orange-500/25 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-700 dark:text-orange-300">
                  <WalletIcon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-orange-900 dark:text-orange-200">
                    {data.cards.awaitingPayment} collection
                    {data.cards.awaitingPayment === 1 ? " is" : "s are"} awaiting payment
                  </p>
                  <p className="text-xs text-orange-800/80 dark:text-orange-300/80">
                    Complete the verified payment so recycling can begin.
                  </p>
                </div>
              </div>
              <Button
                render={<Link href="/dashboard/requests?status=AWAITING_PAYMENT" />}
                nativeButton={false}
                variant="outline"
                size="sm"
                className="self-start border-orange-500/30 sm:self-auto"
              >
                Review &amp; pay <ArrowRightIcon />
              </Button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total requests"
              value={data.cards.totalRequests}
              hint={`${data.cards.pendingRequests} awaiting review or scheduling`}
              icon={ClipboardListIcon}
              tone="brand"
            />
            <StatCard
              label="Scheduled pickups"
              value={data.cards.scheduledPickups}
              hint="Upcoming confirmed collections"
              icon={CalendarClockIcon}
              tone="sky"
            />
            <StatCard
              label="Awaiting payment"
              value={data.cards.awaitingPayment}
              hint={data.cards.awaitingPayment > 0 ? "Action needed" : "Nothing due right now"}
              icon={CreditCardIcon}
              tone={data.cards.awaitingPayment > 0 ? "earth" : "brand"}
            />
            <StatCard
              label="Completed collections"
              value={data.cards.completedCollections}
              hint="Every category recycled and processed"
              icon={CheckCircle2Icon}
              tone="emerald"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="flex items-center gap-3 p-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <ScaleIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Waste collected</p>
                  <p className="truncate text-lg font-semibold">{formatWeight(data.cards.totalWasteCollected)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="flex items-center gap-3 p-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                  <RecycleIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Recycled (processed)</p>
                  <p className="truncate text-lg font-semibold">{formatWeight(data.cards.totalRecycledWeight)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="gap-0 py-0 ring-border">
              <CardContent className="flex items-center gap-3 p-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-forest-foreground">
                  <CreditCardIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Total paid</p>
                  <p className="truncate text-lg font-semibold">{formatCurrency(data.cards.totalAmountPaid)}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Requests over time</CardTitle>
                <CardDescription>Pickup requests you created in the last 6 months.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.monthlyRequests.every((point) => (point.requests ?? 0) === 0) ? (
                  <EmptyState
                    icon={ClipboardListIcon}
                    title="No requests in this period"
                    description="Once you submit pickup requests, your monthly activity will appear here."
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
                <CardTitle className="text-base">Waste outcome</CardTitle>
                <CardDescription>Processed recyclable vs non-recyclable weight.</CardDescription>
              </CardHeader>
              <CardContent>
                {data.cards.totalRecycledWeight + data.cards.totalNonRecyclableWeight === 0 ? (
                  <EmptyState
                    icon={LeafIcon}
                    title="No processed recycling yet"
                    description="After a paid collection is processed, you'll see how much was recycled."
                    className="border-0 bg-transparent py-8"
                  />
                ) : (
                  <DonutChart
                    centerLabel="Processed kg"
                    data={[
                      {
                        name: "Recyclable",
                        value: data.cards.totalRecycledWeight,
                        color: "#1f6f50",
                      },
                      {
                        name: "Non-recyclable",
                        value: data.cards.totalNonRecyclableWeight,
                        color: "#b08968",
                      },
                    ]}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Recent requests</h2>
                <p className="text-sm text-muted-foreground">Your latest five pickup requests.</p>
              </div>
              <Button render={<Link href="/dashboard/requests" />} nativeButton={false} variant="ghost" size="sm">
                View all <ArrowRightIcon />
              </Button>
            </div>

            {data.recentRequests.length === 0 ? (
              <EmptyState
                icon={PackageOpenIcon}
                title="No pickup requests yet"
                description="Tell us what you'd like collected, choose a convenient date and we'll take care of the rest."
                action={
                  <Button render={<Link href="/dashboard/request-pickup" />} nativeButton={false}>
                    <PlusCircleIcon /> Request your first pickup
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {data.recentRequests.map((request) => (
                  <CustomerRequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </section>

          {data.collectionHistory.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">Recent collections</h2>
                <p className="text-sm text-muted-foreground">
                  Requests with recorded actual weights, latest collected first.
                </p>
              </div>
              <Card className="overflow-hidden ring-border">
                <ul className="divide-y">
                  {data.collectionHistory.map((request) => (
                    <li key={request.id}>
                      <Link
                        href={`/dashboard/requests/${request.id}`}
                        className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                            <Trash2Icon className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-sm font-semibold">{request.requestNumber}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {request.items.map((item) => item.categoryName).join(", ")}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-4 text-right">
                          <div>
                            <p className="text-xs text-muted-foreground">Collected</p>
                            <p className="text-sm font-semibold">{formatWeight(request.actualWeight)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Final fee</p>
                            <p className="text-sm font-semibold">{formatCurrency(request.finalFee)}</p>
                          </div>
                          <span className="rounded-full bg-muted px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">
                            {statusLabel(request.requestStatus)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}
        </>
      ) : null}
    </div>
  )
}
