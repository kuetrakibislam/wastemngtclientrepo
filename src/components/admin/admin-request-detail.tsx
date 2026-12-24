"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  ImageIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ReceiptTextIcon,
  RecycleIcon,
  RefreshCwIcon,
  ScaleIcon,
  UserIcon,
} from "lucide-react"

import { AdminRequestActions } from "@/components/admin/admin-request-actions"
import { ErrorState, InfoRow, PageHeader } from "@/components/shared/dashboard-ui"
import { RequestProgress } from "@/components/shared/request-progress"
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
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
import { apiFetch, errorMessage } from "@/lib/api"
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/format"
import type { CollectionRequest, OperatorOption } from "@/lib/types"

function DetailSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-[28rem] w-full rounded-2xl" />
      </div>
    </div>
  )
}

export function AdminRequestDetail({ id }: { id: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [refreshing, setRefreshing] = useState(false)

  const [operators, setOperators] = useState<OperatorOption[]>([])
  const [operatorsError, setOperatorsError] = useState<string | null>(null)
  const [optionsKey, setOptionsKey] = useState(0)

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

  useEffect(() => {
    let cancelled = false
    setOperatorsError(null)
    apiFetch<{ operators: OperatorOption[] }>("/api/operators/active")
      .then((data) => {
        if (!cancelled) setOperators(data.operators ?? [])
      })
      .catch((err) => {
        if (!cancelled) setOperatorsError(errorMessage(err, "Could not load active operators."))
      })
    return () => {
      cancelled = true
    }
  }, [optionsKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  function handleUpdated(updated: CollectionRequest) {
    setRequest(updated)
  }

  if (loading && !request) return <DetailSkeleton />

  if (error && !request) {
    return (
      <div className="space-y-5">
        <Button render={<Link href="/admin/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to all requests
        </Button>
        <ErrorState
          title="Request unavailable"
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
          action={
            <Button render={<Link href="/admin/requests" />} nativeButton={false} variant="outline">
              All requests
            </Button>
          }
        />
      </div>
    )
  }

  if (!request) return null

  const recycling = request.recycling ?? []
  const recyclingByCategory = new Map(recycling.map((record) => [record.categoryId, record]))
  const payments = request.payments ?? []
  const summary = request.recyclingSummary
  const isCollected = Boolean(request.collectedAt) || ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].includes(request.requestStatus)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button render={<Link href="/admin/requests" />} nativeButton={false} variant="ghost" size="sm">
          <ArrowLeftIcon /> Back to all requests
        </Button>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing || loading}>
          {refreshing || loading ? <Spinner /> : <RefreshCwIcon />} Refresh
        </Button>
      </div>

      <PageHeader
        eyebrow="Admin request view"
        title={request.requestNumber}
        description={`Submitted ${formatDateTime(request.createdAt)} by ${request.customer?.name ?? "a customer"} · Last updated ${formatDateTime(request.updatedAt)}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <RequestStatusBadge status={request.requestStatus} className="px-3 py-1 text-xs" />
            <PaymentStatusBadge status={request.paymentStatus} className="px-3 py-1 text-xs" />
          </div>
        }
      />

      {error && (
        <p className="rounded-xl bg-destructive/8 px-3 py-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      <Card className="ring-border">
        <CardContent className="space-y-5">
          {request.rejectionReason && (
            <div className="flex items-start gap-2.5 rounded-xl bg-destructive/8 p-3 text-xs leading-relaxed text-destructive">
              <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
              <p>
                <span className="font-semibold">Rejection reason: </span>
                {request.rejectionReason}
              </p>
            </div>
          )}
          <RequestProgress request={request} />
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          {/* Customer & pickup */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPinIcon className="size-4.5 text-primary" /> Customer &amp; pickup details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-brand-soft/60 p-4">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-border">
                    <UserIcon className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{request.customer?.name ?? "Customer"}</p>
                    {request.customer?.phone && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <PhoneIcon className="size-3" /> {request.customer.phone}
                      </p>
                    )}
                    {request.customer?.email && (
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <MailIcon className="size-3 shrink-0" /> {request.customer.email}
                      </p>
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-border p-4">
                  <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                    Pickup address
                  </p>
                  <p className="mt-1 text-sm font-medium break-words">{request.pickupAddress}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {request.area.areaName}
                    {request.area.city ? `, ${request.area.city}` : ""}
                    {request.area.district ? ` · ${request.area.district}` : ""}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <InfoRow label="Preferred date">{formatDate(request.preferredDate)}</InfoRow>
                <InfoRow label="Preferred slot">{request.preferredTimeSlot}</InfoRow>
                <InfoRow label="Scheduled date">
                  {request.scheduledDate ? formatDate(request.scheduledDate) : "Not scheduled yet"}
                </InfoRow>
                <InfoRow label="Scheduled slot">{request.scheduledTimeSlot ?? "—"}</InfoRow>
              </dl>

              {request.additionalInstructions && (
                <div className="rounded-xl border border-border p-3.5">
                  <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                    Customer instructions
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed break-words">
                    {request.additionalInstructions}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Waste items &amp; pricing</CardTitle>
              <CardDescription>
                Price per kg is snapshotted when the request is created. Final fee = Σ(actual weight ×
                saved price per kg) and is calculated by the server on collection.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-52">Category</TableHead>
                      <TableHead className="text-right">Estimated</TableHead>
                      <TableHead className="text-right">Actual</TableHead>
                      <TableHead className="text-right">Saved price / kg</TableHead>
                      <TableHead className="text-right">Line total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {request.items.map((item) => (
                      <TableRow key={item.categoryId}>
                        <TableCell>
                          <div className="flex items-start gap-3">
                            {item.wasteImage ? (
                              <a
                                href={item.wasteImage}
                                target="_blank"
                                rel="noreferrer"
                                className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.wasteImage}
                                  alt={`${item.categoryName} waste`}
                                  className="size-full object-cover"
                                />
                              </a>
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
                        <TableCell className="text-right font-semibold tabular-nums">
                          {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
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

              <ul className="space-y-3 md:hidden">
                {request.items.map((item) => (
                  <li key={item.categoryId} className="rounded-2xl border border-border p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        {item.wasteImage ? (
                          <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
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
                          <p className="text-sm font-semibold">{item.categoryName}</p>
                          {item.wasteDescription && (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {item.wasteDescription}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatCurrency(item.actualLineTotal ?? item.estimatedLineTotal)}
                      </span>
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

          {/* Collection record */}
          {isCollected && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ScaleIcon className="size-4.5 text-primary" /> Collection &amp; final fee
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <InfoRow label="Collected at">
                    {request.collectedAt ? formatDateTime(request.collectedAt) : "—"}
                  </InfoRow>
                  <InfoRow label="Collection date">
                    {request.collectionDate ? formatDate(request.collectionDate) : "—"}
                  </InfoRow>
                  <InfoRow label="Actual weight">{formatWeight(request.actualWeight)}</InfoRow>
                  <InfoRow label="Final fee">
                    {request.finalFee != null ? formatCurrency(request.finalFee) : "Not calculated"}
                  </InfoRow>
                </dl>
                {request.collectionNotes && (
                  <div>
                    <p className="text-[0.7rem] font-medium tracking-wide text-muted-foreground uppercase">
                      Operator collection notes
                    </p>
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
                      className="block max-w-sm overflow-hidden rounded-xl border border-border bg-muted"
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

          {/* Recycling */}
          {(recycling.length > 0 || ["PAID", "COMPLETED"].includes(request.requestStatus)) && (
            <Card className="ring-border">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">Recycling progress</CardTitle>
                    <CardDescription>
                      Recycling starts only after verified payment. Every category must be marked
                      processed before the request can complete.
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
                      <p className="text-xs text-muted-foreground">Recyclable (processed)</p>
                      <p className="mt-0.5 text-xl font-semibold text-emerald-800 dark:text-emerald-300">
                        {formatWeight(summary.totalRecyclableWeight)}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-sand p-3.5 ring-1 ring-earth/20">
                      <p className="text-xs text-muted-foreground">Non-recyclable (processed)</p>
                      <p className="mt-0.5 text-xl font-semibold text-earth">
                        {formatWeight(summary.totalNonRecyclableWeight)}
                      </p>
                    </div>
                  </div>
                )}
                <ul className="space-y-3">
                  {request.items.map((item) => {
                    const record = recyclingByCategory.get(item.categoryId)
                    return (
                      <li key={item.categoryId} className="rounded-2xl border border-border p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold">{item.categoryName}</p>
                            <p className="text-xs text-muted-foreground">
                              Collected {item.actualWeight != null ? formatWeight(item.actualWeight) : "—"}
                            </p>
                          </div>
                          {record ? (
                            <ProcessingStatusBadge status={record.processingStatus} />
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              {request.requestStatus === "PAID" ? "Awaiting operator record" : "Not recorded"}
                            </span>
                          )}
                        </div>
                        {record && (
                          <div className="mt-3 space-y-2">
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
                                <dt className="text-muted-foreground">Center</dt>
                                <dd className="mt-0.5 text-sm font-medium">
                                  {record.recyclingCenter
                                    ? `${record.recyclingCenter.name}, ${record.recyclingCenter.location}`
                                    : "Not assigned"}
                                </dd>
                              </div>
                            </dl>
                            {record.processingNotes && (
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                <span className="font-medium text-foreground">Notes: </span>
                                {record.processingNotes}
                              </p>
                            )}
                            {record.processedAt && (
                              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <CheckCircle2Icon className="size-3.5 text-primary" /> Processed{" "}
                                {formatDateTime(record.processedAt)}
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

          {/* Payments */}
          {payments.length > 0 && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCardIcon className="size-4.5 text-primary" /> Payment attempts
                </CardTitle>
                <CardDescription>
                  Every Stripe Checkout session for this request. Only server-verified payments are
                  marked Paid, and duplicate successful payments are prevented.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="divide-y">
                  {payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold">{formatCurrency(payment.amount)}</span>
                          <PaymentStatusBadge status={payment.paymentStatus} />
                          <span className="text-xs text-muted-foreground">{payment.currency}</span>
                        </div>
                        <p className="mt-1 truncate font-mono text-[0.68rem] text-muted-foreground">
                          {payment.transactionId}
                        </p>
                      </div>
                      <div className="shrink-0 text-xs text-muted-foreground sm:text-right">
                        <p>Started {formatDateTime(payment.createdAt)}</p>
                        {payment.paidAt && (
                          <p className="font-medium text-emerald-700 dark:text-emerald-300">
                            Paid {formatDateTime(payment.paidAt)}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Activity timeline</CardTitle>
              <CardDescription>Every verified workflow transition for this request.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-0">
                {request.timeline.map((event, index) => (
                  <li key={`${event.status}-${event.at}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {index < request.timeline.length - 1 && (
                      <span className="absolute top-5 left-[7px] h-full w-px bg-border" aria-hidden="true" />
                    )}
                    <span className="relative z-10 mt-1.5 size-3.5 shrink-0 rounded-full bg-primary ring-4 ring-card" />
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

        {/* Action sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <AdminRequestActions
            request={request}
            operators={operators}
            operatorsError={operatorsError}
            onUpdated={handleUpdated}
            onReloadOptions={() => setOptionsKey((key) => key + 1)}
          />

          {request.operator && (
            <Card className="ring-border">
              <CardHeader>
                <CardTitle className="text-base">Assigned operator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                    <UserIcon className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{request.operator.name ?? "Operator"}</p>
                    {request.operator.phone && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <PhoneIcon className="size-3" /> {request.operator.phone}
                      </p>
                    )}
                    {request.operator.email && (
                      <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <MailIcon className="size-3 shrink-0" /> {request.operator.email}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ReceiptTextIcon className="size-4.5 text-primary" /> Fee summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Estimated weight</span>
                <span>{formatWeight(request.estimatedWeight)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Estimated fee</span>
                <span>{formatCurrency(request.estimatedFee)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Actual weight</span>
                <span>{request.actualWeight != null ? formatWeight(request.actualWeight) : "Not collected yet"}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  {request.finalFee != null ? "Final fee" : "Estimated fee"}
                </span>
                <span className="text-xl font-semibold tracking-tight">
                  {formatCurrency(request.finalFee ?? request.estimatedFee)}
                </span>
              </div>
              <p className="flex items-start gap-1.5 pt-1 text-[0.7rem] leading-relaxed text-muted-foreground">
                <CalendarDaysIcon className="mt-0.5 size-3.5 shrink-0" />
                Final fee is computed on the server from actual collected weights × saved price per kg.
              </p>
            </CardContent>
          </Card>

          <Card className="ring-border">
            <CardHeader>
              <CardTitle className="text-base">Workflow timestamps</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4">
                <InfoRow label="Approved">{request.approvedAt ? formatDateTime(request.approvedAt) : "—"}</InfoRow>
                <InfoRow label="Scheduled">{request.scheduledAt ? formatDateTime(request.scheduledAt) : "—"}</InfoRow>
                <InfoRow label="Collected">{request.collectedAt ? formatDateTime(request.collectedAt) : "—"}</InfoRow>
                <InfoRow label="Fee confirmed">{request.feeConfirmedAt ? formatDateTime(request.feeConfirmedAt) : "—"}</InfoRow>
                <InfoRow label="Paid">{request.paidAt ? formatDateTime(request.paidAt) : "—"}</InfoRow>
                <InfoRow label="Completed">{request.completedAt ? formatDateTime(request.completedAt) : "—"}</InfoRow>
                <InfoRow label="Rejected">{request.rejectedAt ? formatDateTime(request.rejectedAt) : "—"}</InfoRow>
                <InfoRow label="Cancelled">{request.cancelledAt ? formatDateTime(request.cancelledAt) : "—"}</InfoRow>
              </dl>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}
