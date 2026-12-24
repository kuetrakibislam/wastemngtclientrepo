"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  ImageIcon,
  InfoIcon,
  MapPinIcon,
  PhoneIcon,
  RecycleIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  TruckIcon,
  UserIcon,
  XCircleIcon,
} from "lucide-react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import {
  ErrorState,
  InfoRow,
  PageHeader,
} from "@/components/shared/dashboard-ui"
import { RequestProgress } from "@/components/shared/request-progress"
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { apiFetch, errorMessage } from "@/lib/api"
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/format"
import type { CollectionRequest, PaymentStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const CANCELLABLE: CollectionRequest["requestStatus"][] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
]

const TIMELINE_TONES: Record<string, string> = {
  REQUESTED: "bg-amber-500",
  APPROVED: "bg-sky-500",
  REJECTED: "bg-destructive",
  SCHEDULED: "bg-indigo-500",
  COLLECTED: "bg-teal-500",
  AWAITING_PAYMENT: "bg-orange-500",
  PAID: "bg-emerald-500",
  COMPLETED: "bg-primary",
  CANCELLED: "bg-muted-foreground",
}

function DetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  )
}

export function CustomerRequestDetailView({ id }: { id: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [paying, setPaying] = useState(false)

  useEffect(() => {
    let cancelled = false
    setError(null)
    setLoading(true)
    apiFetch<{ request: CollectionRequest }>(`/api/requests/${id}`)
      .then((data) => {
        if (!cancelled) setRequest(data.request)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err, "Could not load this collection request."))
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
          setRefreshing(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  async function handleCancel() {
    if (!request) return
    setCancelling(true)
    try {
      await apiFetch(`/api/requests/${request.id}/cancel`, { method: "PATCH" })
      setCancelOpen(false)
      toast.add({
        title: "Request cancelled",
        description: `${request.requestNumber} was cancelled.`,
        type: "success",
      })
      refresh()
    } catch (err) {
      toast.add({
        title: "Could not cancel request",
        description: errorMessage(err, "Please try again."),
        type: "error",
      })
    } finally {
      setCancelling(false)
    }
  }

  async function handlePay() {
    if (!request || paying) return
    setPaying(true)
    try {
      const session = await apiFetch<{
        paymentId: string
        sessionId: string
        url: string | null
        amount: number
        currency: string
        reused: boolean
        requiresVerification?: boolean
      }>("/api/payments/initiate", {
        method: "POST",
        body: { requestId: request.id },
      })

      if (session.url) {
        // Redirect to Stripe's hosted Checkout page. The server verifies the
        // result independently when Stripe redirects back to /payment/success.
        window.location.assign(session.url)
        return
      }

      if (session.requiresVerification) {
        const result = await apiFetch<{
          verified: boolean
          payment: { paymentStatus: PaymentStatus; amount: number }
        }>(
          "/api/payments/success",
          { method: "POST", body: { sessionId: session.sessionId } }
        )
        toast.add({
          title: "Payment verified",
          description: `Your payment of ${formatCurrency(result.payment.amount)} is confirmed.`,
          type: "success",
        })
        refresh()
        setPaying(false)
        return
      }

      throw new Error("Stripe did not return a checkout link. Please try again.")
    } catch (err) {
      toast.add({
        title: "Could not start payment",
        description: errorMessage(err, "Please try again in a moment."),
        type: "error",
      })
      setPaying(false)
    }
  }

  if (loading && !request) return <DetailSkeleton />

  if (error && !request) {
    return (
      <div className="space-y-5">
        <Button render={<Link href="/dashboard/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to requests
        </Button>
        <ErrorState
          title="Request unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
          action={
            <Button render={<Link href="/dashboard/requests" />} nativeButton={false} variant="outline">
              All requests
            </Button>
          }
        />
      </div>
    )
  }

  if (!request) return null

  const canCancel = CANCELLABLE.includes(request.requestStatus)
  const canPay = request.requestStatus === "AWAITING_PAYMENT" && request.paymentStatus !== "PAID"
  const recycling = request.recycling ?? []
  const recyclingByCategory = new Map(recycling.map((record) => [record.categoryId, record]))
  const payments = request.payments ?? []
  const showRecycling =
    recycling.length > 0 || request.requestStatus === "PAID" || request.requestStatus === "COMPLETED"
  const summary = request.recyclingSummary

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button render={<Link href="/dashboard/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to requests
        </Button>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing || loading}>
          {refreshing || loading ? <Spinner /> : <RefreshCwIcon />} Refresh
        </Button>
      </div>

      <PageHeader
        eyebrow="Pickup request"
        title={request.requestNumber}
        description={`Submitted ${formatDateTime(request.createdAt)} · Last updated ${formatDateTime(request.updatedAt)}`}
        actions={
          canCancel ? (
            <Button
              variant="outline"
              className="h-10 border-destructive/30 px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              <XCircleIcon /> Cancel request
            </Button>
          ) : undefined
        }
      />

      {error && (
        <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      {/* Status + progress */}
      <Card className="ring-border">
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <RequestStatusBadge status={request.requestStatus} className="px-3 py-1 text-xs" />
            <PaymentStatusBadge status={request.paymentStatus} className="px-3 py-1 text-xs" />
            {request.requestStatus === "AWAITING_PAYMENT" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/12 px-3 py-1 text-xs font-medium text-orange-800 dark:text-orange-300">
                <AlertTriangleIcon className="size-3.5" /> Payment required
              </span>
            )}
            {request.requestStatus === "COMPLETED" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 text-xs font-medium text-primary">
                <CheckCircle2Icon className="size-3.5" /> Loop closed
              </span>
            )}
          </div>
          <RequestProgress request={request} />
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          {/* Items */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Collected items</CardTitle>
              <CardDescription>
                Estimated weights are what you entered; actual weights are recorded by the operator
                during collection.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Desktop table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-52">Category</TableHead>
                      <TableHead className="text-right">Est. weight</TableHead>
                      <TableHead className="text-right">Actual weight</TableHead>
                      <TableHead className="text-right">Price / kg</TableHead>
                      <TableHead className="text-right">Line total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {request.items.map((item) => (
                      <TableRow key={item.categoryId}>
                        <TableCell>
                          <div className="flex items-start gap-3">
                            {item.wasteImage ? (
                              <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.wasteImage}
                                  alt={`${item.categoryName} waste`}
                                  className="size-full object-cover"
                                />
                              </span>
                            ) : (
                              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                                <RecycleIcon className="size-5" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-medium">{item.categoryName}</p>
                              {item.wasteDescription && (
                                <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
                                  {item.wasteDescription}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatWeight(item.estimatedWeight)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrency(item.pricePerKg)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <p className="font-semibold">
                            {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
                          </p>
                          <p className="text-[0.68rem] text-muted-foreground">
                            {item.actualLineTotal != null ? "actual" : "estimated"}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell className="font-semibold">Total</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatWeight(request.estimatedWeight)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {request.actualWeight != null ? formatWeight(request.actualWeight) : "—"}
                      </TableCell>
                      <TableCell />
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatCurrency(request.finalFee ?? request.estimatedFee)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              {/* Mobile cards */}
              <ul className="space-y-3 md:hidden">
                {request.items.map((item) => (
                  <li key={item.categoryId} className="rounded-2xl border border-border p-3.5">
                    <div className="flex items-start gap-3">
                      {item.wasteImage ? (
                        <span className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.wasteImage}
                            alt={`${item.categoryName} waste`}
                            className="size-full object-cover"
                          />
                        </span>
                      ) : (
                        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-primary">
                          <RecycleIcon className="size-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.categoryName}</p>
                        {item.wasteDescription && (
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {item.wasteDescription}
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-semibold">
                        {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
                      </p>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/60 p-2.5 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Estimated</dt>
                        <dd className="font-medium">{formatWeight(item.estimatedWeight)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Actual</dt>
                        <dd className="font-medium">
                          {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Price / kg</dt>
                        <dd className="font-medium">{formatCurrency(item.pricePerKg)}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Recycling */}
          {showRecycling && (
            <Card className="ring-border">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">Recycling tracking</CardTitle>
                    <CardDescription>
                      Recycling starts only after payment is verified. Recyclable + non-recyclable
                      weight must equal the collected weight for each category.
                    </CardDescription>
                  </div>
                  {summary && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-primary">
                      <RecycleIcon className="size-3.5" />
                      {summary.processedCategories} of {summary.totalCategories} processed
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {summary && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-emerald-500/8 p-3.5 ring-1 ring-emerald-500/20">
                      <p className="text-xs text-muted-foreground">Recyclable (processed records)</p>
                      <p className="mt-0.5 text-xl font-semibold text-emerald-800 dark:text-emerald-300">
                        {formatWeight(summary.totalRecyclableWeight)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-sand p-3.5 ring-1 ring-earth/20">
                      <p className="text-xs text-muted-foreground">Non-recyclable (processed records)</p>
                      <p className="mt-0.5 text-xl font-semibold text-earth">
                        {formatWeight(summary.totalNonRecyclableWeight)}
                      </p>
                    </div>
                  </div>
                )}

                {request.requestStatus === "PAID" && recycling.length === 0 && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-brand-soft/70 p-3.5 text-xs leading-relaxed text-forest">
                    <InfoIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>
                      Your payment is verified. Your operator will record how each category is split
                      into recyclable and non-recyclable weight and process it at a recycling center.
                    </p>
                  </div>
                )}

                <ul className="space-y-3">
                  {request.items.map((item) => {
                    const record = recyclingByCategory.get(item.categoryId)
                    return (
                      <li key={item.categoryId} className="rounded-2xl border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-soft text-primary">
                              <RecycleIcon className="size-4.5" />
                            </span>
                            <div>
                              <p className="text-sm font-semibold">{item.categoryName}</p>
                              <p className="text-xs text-muted-foreground">
                                Collected {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                              </p>
                            </div>
                          </div>
                          {record ? (
                            <ProcessingStatusBadge status={record.processingStatus} />
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              {request.paymentStatus === "PAID" ? "Awaiting recycling record" : "Pending payment"}
                            </span>
                          )}
                        </div>

                        {record && (
                          <div className="mt-3 space-y-3">
                            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-xs sm:grid-cols-3">
                              <div>
                                <dt className="text-muted-foreground">Recyclable</dt>
                                <dd className="mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                                  {formatWeight(record.recyclableWeight)}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-muted-foreground">Non-recyclable</dt>
                                <dd className="mt-0.5 text-sm font-semibold text-earth">
                                  {formatWeight(record.nonRecyclableWeight)}
                                </dd>
                              </div>
                              <div className="col-span-2 sm:col-span-1">
                                <dt className="text-muted-foreground">Recycling center</dt>
                                <dd className="mt-0.5 text-sm font-medium">
                                  {record.recyclingCenter
                                    ? `${record.recyclingCenter.name}, ${record.recyclingCenter.location}`
                                    : "Not assigned yet"}
                                </dd>
                              </div>
                            </dl>
                            {record.processingNotes && (
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                <span className="font-medium text-foreground">Processing notes: </span>
                                {record.processingNotes}
                              </p>
                            )}
                            {record.processedAt && (
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <CheckCircle2Icon className="size-3.5 text-primary" />
                                Processed {formatDateTime(record.processedAt)}
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Activity timeline</CardTitle>
              <CardDescription>Every verified status change for this request.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-0">
                {request.timeline.map((event, index) => (
                  <li key={`${event.status}-${event.at}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {index < request.timeline.length - 1 && (
                      <span
                        className="absolute top-5 left-[7px] h-full w-px bg-border"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full ring-4 ring-card",
                        TIMELINE_TONES[event.status] ?? "bg-primary"
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{event.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(event.at)}</p>
                      {event.note && (
                        <p className="mt-1 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs leading-relaxed text-muted-foreground">
                          {event.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          {/* Payment / fee */}
          <Card
            className={cn(
              "ring-border",
              canPay && "ring-2 ring-orange-500/30"
            )}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCardIcon className="size-4.5 text-primary" /> Fee &amp; payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Estimated fee</dt>
                  <dd>{formatCurrency(request.estimatedFee)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Estimated weight</dt>
                  <dd>{formatWeight(request.estimatedWeight)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Actual weight</dt>
                  <dd>{request.actualWeight != null ? formatWeight(request.actualWeight) : "Not collected yet"}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
                  <dt className="font-semibold">
                    {request.finalFee != null ? "Final fee" : "Estimated fee"}
                  </dt>
                  <dd className="text-xl font-semibold tracking-tight">
                    {formatCurrency(request.finalFee ?? request.estimatedFee)}
                  </dd>
                </div>
              </dl>

              {request.finalFee != null && (
                <p className="rounded-xl bg-cream p-2.5 text-[0.7rem] leading-relaxed text-muted-foreground">
                  Final fee = actual collected weight × the price per kg saved when you submitted
                  the request.
                </p>
              )}

              {canPay ? (
                <div className="space-y-3">
                  {request.paymentStatus === "FAILED" && (
                    <div className="flex items-start gap-2 rounded-xl bg-destructive/8 p-3 text-xs leading-relaxed text-destructive">
                      <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
                      <p>
                        Your last payment attempt was not completed. No verified payment was
                        recorded — you can retry securely below.
                      </p>
                    </div>
                  )}
                  {request.paymentStatus === "PENDING" && (
                    <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                      <ClockIcon className="mt-0.5 size-4 shrink-0" />
                      <p>
                        A secure checkout session is open. Continue to it below, or a new one will
                        be created if it has expired.
                      </p>
                    </div>
                  )}
                  <Button className="h-11 w-full text-sm" onClick={() => void handlePay()} disabled={paying}>
                    {paying ? <Spinner /> : <ShieldCheckIcon />}
                    {paying
                      ? "Redirecting to Stripe…"
                      : request.paymentStatus === "PENDING"
                        ? `Continue payment · ${formatCurrency(request.finalFee)}`
                        : `Pay ${formatCurrency(request.finalFee)} with Stripe`}
                  </Button>
                  <p className="text-center text-[0.68rem] leading-relaxed text-muted-foreground">
                    You&apos;ll be redirected to Stripe&apos;s hosted Checkout. Payments run in Stripe
                    test mode and are verified on the server before this request is marked as paid.
                  </p>
                </div>
              ) : request.paymentStatus === "PAID" ? (
                <div className="flex items-start gap-2.5 rounded-xl bg-emerald-500/8 p-3 text-xs leading-relaxed text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-300">
                  <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" />
                  <p>
                    Payment verified{request.paidAt ? ` on ${formatDateTime(request.paidAt)}` : ""}.
                    Recycling can now be recorded by your operator.
                  </p>
                </div>
              ) : request.requestStatus === "COLLECTED" ? (
                <div className="rounded-xl bg-brand-soft/70 p-3 text-xs leading-relaxed text-forest">
                  Waste collected and weighed. The operator will confirm the final fee, then the
                  payment button will appear here.
                </div>
              ) : (
                <div className="rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
                  Nothing to pay yet. Payment becomes available after collection and fee
                  confirmation.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pickup details */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Pickup details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Pickup address</p>
                  <p className="mt-0.5 text-sm font-medium break-words">{request.pickupAddress}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {request.area.areaName}
                    {request.area.city ? `, ${request.area.city}` : ""}
                    {request.area.district ? ` · ${request.area.district}` : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl bg-muted/50 p-3 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="flex items-start gap-2">
                  <CalendarDaysIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Preferred</p>
                    <p className="mt-0.5 text-xs font-medium sm:text-sm">
                      {formatDate(request.preferredDate)}
                      <br />
                      {request.preferredTimeSlot}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarClockIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Scheduled</p>
                    <p className="mt-0.5 text-xs font-medium sm:text-sm">
                      {request.scheduledDate ? (
                        <>
                          {formatDate(request.scheduledDate)}
                          <br />
                          {request.scheduledTimeSlot}
                        </>
                      ) : (
                        "Not scheduled yet"
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {request.additionalInstructions && (
                <div>
                  <p className="text-xs text-muted-foreground">Your instructions</p>
                  <p className="mt-1 text-sm leading-relaxed break-words">
                    {request.additionalInstructions}
                  </p>
                </div>
              )}

              {request.rejectionReason && (
                <div className="rounded-xl bg-destructive/8 p-3 text-xs leading-relaxed text-destructive">
                  <span className="font-semibold">Rejection reason: </span>
                  {request.rejectionReason}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Operator & collection */}
          {(request.operator || request.collectedAt || request.collectionNotes || request.collectionProof) && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TruckIcon className="size-4.5 text-primary" /> Collection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {request.operator ? (
                  <div className="flex items-start gap-3 rounded-xl bg-brand-soft/60 p-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-border">
                      <UserIcon className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{request.operator.name ?? "Assigned operator"}</p>
                      {request.operator.phone && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                          <PhoneIcon className="size-3" /> {request.operator.phone}
                        </p>
                      )}
                      {request.operator.email && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {request.operator.email}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    An operator will be assigned when an admin approves this request.
                  </p>
                )}

                <dl className="grid grid-cols-2 gap-3">
                  <InfoRow label="Collected at">
                    {request.collectedAt ? formatDateTime(request.collectedAt) : "—"}
                  </InfoRow>
                  <InfoRow label="Collection date">
                    {request.collectionDate ? formatDate(request.collectionDate) : "—"}
                  </InfoRow>
                </dl>

                {request.collectionNotes && (
                  <div>
                    <p className="text-xs text-muted-foreground">Operator notes</p>
                    <p className="mt-1 text-sm leading-relaxed break-words">{request.collectionNotes}</p>
                  </div>
                )}

                {request.collectionProof && (
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <ImageIcon className="size-3.5" /> Collection proof
                    </p>
                    <a
                      href={request.collectionProof}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={request.collectionProof}
                        alt="Collection proof"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Payment attempts */}
          {payments.length > 0 && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Payment attempts</CardTitle>
                <CardDescription>
                  Every checkout session for this request. Only verified payments count.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {payments.map((payment) => (
                    <li key={payment.id} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{formatCurrency(payment.amount)}</span>
                        <PaymentStatusBadge status={payment.paymentStatus} />
                      </div>
                      <p className="truncate font-mono text-[0.68rem] text-muted-foreground">
                        {payment.transactionId}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-[0.7rem] text-muted-foreground">
                        <span>Started {formatDateTime(payment.createdAt)}</span>
                        {payment.paidAt && <span>Paid {formatDateTime(payment.paidAt)}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel this pickup request?"
        description={`Request ${request.requestNumber} will be cancelled and no pickup will take place. You can always create a new request later. This cannot be undone.`}
        confirmLabel={cancelling ? "Cancelling…" : "Yes, cancel request"}
        cancelLabel="Keep request"
        onConfirm={() => void handleCancel()}
        pending={cancelling}
        destructive
      />
    </div>
  )
}
